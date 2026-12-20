package fr.mesapplis.santeconnect

// ⌚ Essai Santé Connect (20/12/2026)
// But : voir TOUT ce que la montre Amazfit (appli Zepp), COROS ou d'autres applis envoient dans Santé Connect,
// avant de décider ce que l'onglet ⌚ Amazfit du Journal d'activité ira lire. Lecture seule, sans internet.

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.*
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.Locale
import kotlin.reflect.KClass

class MainActivity : ComponentActivity() {

    private val zone: ZoneId = ZoneId.systemDefault()
    private val fJour = DateTimeFormatter.ofPattern("EEE dd/MM", Locale.FRENCH)
    private val fHeure = DateTimeFormatter.ofPattern("HH:mm", Locale.FRENCH)
    private val fComplet = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm", Locale.FRENCH)

    // Tous les types lus (nom affiché → type Santé Connect)
    private val types: List<Pair<String, KClass<out Record>>> = listOf(
        "❤️ Cœur (FC)" to HeartRateRecord::class,
        "💤 FC de repos" to RestingHeartRateRecord::class,
        "🧘 VFC (RMSSD)" to HeartRateVariabilityRmssdRecord::class,
        "😴 Sommeil" to SleepSessionRecord::class,
        "👣 Pas" to StepsRecord::class,
        "🫁 Oxygène (SpO2)" to OxygenSaturationRecord::class,
        "🌬️ Respiration" to RespiratoryRateRecord::class,
        "⚖️ Poids" to WeightRecord::class,
        "🩺 Tension" to BloodPressureRecord::class,
        "🏃 Séances" to ExerciseSessionRecord::class,
        "🔥 Calories actives" to ActiveCaloriesBurnedRecord::class,
        "🔥 Calories totales" to TotalCaloriesBurnedRecord::class,
        "📏 Distance" to DistanceRecord::class,
        "🫀 VO2max" to Vo2MaxRecord::class,
        "🌡️ Température" to BodyTemperatureRecord::class,
        "🧈 Masse grasse" to BodyFatRecord::class,
        "📐 Taille" to HeightRecord::class,
        "💨 Vitesse" to SpeedRecord::class,
        "🪜 Étages" to FloorsClimbedRecord::class,
        "💧 Eau bue" to HydrationRecord::class,
    )
    private val permissions: Set<String> = types.map { HealthPermission.getReadPermission(it.second) }.toSet()

    private lateinit var etat: TextView
    private lateinit var resultat: TextView
    private var rapport = ""
    private var jours = 14L

    private val demande = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { accordees ->
        if (accordees.isEmpty()) {
            etat.text = "❌ Aucune autorisation donnée. Si la fenêtre ne s'est pas ouverte : bouton « ⚙️ Ouvrir Santé Connect » → Autorisations des applis → Essai Santé Connect → Tout autoriser."
        } else {
            etat.text = "✅ ${accordees.size} autorisations sur ${permissions.size}. Lecture en cours…"
            lire()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = (16 * resources.displayMetrics.density).toInt()
        val colonne = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad * 2, pad, pad)
            setBackgroundColor(Color.WHITE)
        }
        colonne.addView(TextView(this).apply {
            text = "⌚ Essai Santé Connect"
            textSize = 22f; setTypeface(null, Typeface.BOLD); setTextColor(Color.BLACK)
        })
        colonne.addView(TextView(this).apply {
            text = "Lit seulement (n'écrit rien) ce que tes montres envoient dans Santé Connect, puis fait un rapport à copier pour Claude.\n\nAvant : dans l'appli Zepp → Profil → Ajouter des comptes → Santé Connect → tout cocher, puis synchroniser la montre."
            textSize = 15f; setTextColor(Color.DKGRAY); setPadding(0, pad / 2, 0, pad / 2)
        })
        etat = TextView(this).apply { textSize = 16f; setTextColor(Color.BLACK); setPadding(0, pad / 2, 0, pad / 2) }
        colonne.addView(etat)

        fun bouton(t: String, action: () -> Unit) = Button(this).apply {
            text = t; textSize = 16f; isAllCaps = false
            setOnClickListener { action() }
            colonne.addView(this, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        }
        bouton("🔓 Autoriser et lire (14 jours)") { jours = 14; autoriserPuisLire() }
        bouton("📅 Lire 30 jours") { jours = 30; autoriserPuisLire() }
        bouton("📋 Copier le rapport") { copier() }
        bouton("⚙️ Ouvrir Santé Connect") { ouvrirSanteConnect() }

        resultat = TextView(this).apply {
            textSize = 13f; setTextColor(Color.BLACK); setTextIsSelectable(true)
            typeface = Typeface.MONOSPACE; setPadding(0, pad, 0, pad * 2)
        }
        colonne.addView(resultat)
        setContentView(ScrollView(this).apply { setBackgroundColor(Color.WHITE); addView(colonne) })

        etat.text = when (HealthConnectClient.getSdkStatus(this)) {
            HealthConnectClient.SDK_AVAILABLE -> "Santé Connect est présent sur le téléphone. Appuie sur 🔓."
            HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "⚠️ Santé Connect doit être mis à jour (Play Store)."
            else -> "❌ Santé Connect n'est pas disponible sur ce téléphone."
        }
    }

    private fun autoriserPuisLire() {
        if (HealthConnectClient.getSdkStatus(this) != HealthConnectClient.SDK_AVAILABLE) return
        lifecycleScope.launch {
            try {
                val client = HealthConnectClient.getOrCreate(this@MainActivity)
                val deja = client.permissionController.getGrantedPermissions()
                if (deja.containsAll(permissions)) lire() else demande.launch(permissions)
            } catch (e: Exception) {
                etat.text = "❌ Erreur : ${e.message}"
            }
        }
    }

    private fun ouvrirSanteConnect() {
        val actions = listOf("android.health.connect.action.HEALTH_HOME_SETTINGS", "androidx.health.ACTION_HEALTH_CONNECT_SETTINGS")
        for (a in actions) {
            try { startActivity(Intent(a)); return } catch (e: Exception) { }
        }
        Toast.makeText(this, "Impossible d'ouvrir Santé Connect", Toast.LENGTH_LONG).show()
    }

    private fun copier() {
        if (rapport.isEmpty()) { Toast.makeText(this, "Lis d'abord les données (🔓)", Toast.LENGTH_SHORT).show(); return }
        val cm = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
        cm.setPrimaryClip(ClipData.newPlainText("Essai Santé Connect", rapport))
        Toast.makeText(this, "📋 Rapport copié : colle-le dans la conversation Claude", Toast.LENGTH_LONG).show()
    }

    // Lit toutes les pages d'un type
    @Suppress("UNCHECKED_CAST")
    private suspend fun toutLire(client: HealthConnectClient, k: KClass<out Record>, debut: Instant, fin: Instant): List<Record> {
        val liste = ArrayList<Record>()
        var jeton: String? = null
        do {
            val rep = client.readRecords(
                ReadRecordsRequest(
                    recordType = k as KClass<Record>,
                    timeRangeFilter = TimeRangeFilter.between(debut, fin),
                    pageSize = 5000,
                    pageToken = jeton,
                )
            )
            liste.addAll(rep.records)
            jeton = rep.pageToken
        } while (jeton != null && liste.size < 200000)
        return liste
    }

    private fun source(p: String): String = when {
        p.startsWith("com.huami") || p.contains("zepp", true) -> "Zepp (Amazfit)"
        p.contains("coros", true) -> "COROS"
        p == "com.mi.health" || p.contains("xiaomi", true) -> "Mi Fitness"
        p.contains("google.android.apps.fitness") -> "Google Fit"
        p.contains("samsung") -> "Samsung Health"
        p.contains("healthdata") || p == "android" -> "Santé Connect / téléphone"
        else -> p
    }

    private fun jour(i: Instant): LocalDate = i.atZone(zone).toLocalDate()
    private fun j(i: Instant) = i.atZone(zone).format(fJour)
    private fun h(i: Instant) = i.atZone(zone).format(fHeure)
    private fun r1(d: Double) = String.format(Locale.FRENCH, "%.1f", d)
    private fun r0(d: Double) = String.format(Locale.FRENCH, "%.0f", d)
    private fun duree(min: Long) = "${min / 60} h ${String.format("%02d", min % 60)}"

    private fun lire() {
        lifecycleScope.launch {
            val sb = StringBuilder()
            val fin = Instant.now()
            val debut = fin.minus(jours, ChronoUnit.DAYS)
            sb.append("⌚ ESSAI SANTÉ CONNECT — ${fin.atZone(zone).format(fComplet)} — ${jours} derniers jours\n")
            try {
                val client = HealthConnectClient.getOrCreate(this@MainActivity)
                val accordees = client.permissionController.getGrantedPermissions()
                val sourcesVues = LinkedHashMap<String, Int>()
                val resume = StringBuilder()
                val detail = StringBuilder()
                for ((nom, k) in types) {
                    if (!accordees.contains(HealthPermission.getReadPermission(k))) {
                        resume.append("$nom : non autorisé\n"); continue
                    }
                    etat.text = "Lecture : $nom…"
                    val recs = try { toutLire(client, k, debut, fin) } catch (e: Exception) {
                        resume.append("$nom : erreur (${e.message})\n"); continue
                    }
                    if (recs.isEmpty()) { resume.append("$nom : rien\n"); continue }
                    val parSource = recs.groupingBy { source(it.metadata.dataOrigin.packageName) }.eachCount()
                    parSource.forEach { (s, n) -> sourcesVues[s] = (sourcesVues[s] ?: 0) + n }
                    resume.append("$nom : ${recs.size} — " + parSource.entries.joinToString(", ") { "${it.key} ${it.value}" } + "\n")
                    detail.append("\n== $nom ==\n")
                    // Un tableau par source, pour comparer les montres
                    for ((s, liste) in recs.groupBy { source(it.metadata.dataOrigin.packageName) }) {
                        detail.append("-- $s --\n")
                        detail.append(detailType(liste))
                    }
                }
                sb.append("\nSOURCES : " + (if (sourcesVues.isEmpty()) "aucune" else sourcesVues.entries.joinToString(", ") { "${it.key} (${it.value})" }) + "\n")
                sb.append("\nRÉSUMÉ\n").append(resume).append(detail)
                etat.text = "✅ Lecture terminée. Appuie sur 📋 Copier le rapport."
            } catch (e: Exception) {
                sb.append("\n❌ Erreur : ${e.message}\n")
                etat.text = "❌ Erreur : ${e.message}"
            }
            rapport = sb.toString()
            resultat.text = rapport
        }
    }

    // Détail lisible d'un type (une ligne par jour quand il y a beaucoup de mesures)
    private fun detailType(liste: List<Record>): String {
        val sb = StringBuilder()
        when (liste.first()) {
            is HeartRateRecord -> {
                val pts = liste.flatMap { (it as HeartRateRecord).samples }.sortedBy { it.time }
                sb.append("Jour | mesures | min | moy | max | min nuit (0-6 h)\n")
                for ((d, l) in pts.groupBy { jour(it.time) }.toSortedMap()) {
                    val v = l.map { it.beatsPerMinute }
                    val nuit = l.filter { it.time.atZone(zone).hour < 6 }.map { it.beatsPerMinute }
                    sb.append("${d.format(fJour)} | ${v.size} | ${v.min()} | ${v.average().toLong()} | ${v.max()} | ${nuit.minOrNull() ?: "-"}\n")
                }
                if (pts.size > 1) {
                    val ecart = pts.zipWithNext { a, b -> ChronoUnit.SECONDS.between(a.time, b.time) }.sorted()
                    sb.append("Écart habituel entre 2 mesures : ${ecart[ecart.size / 2]} s\n")
                }
            }
            is RestingHeartRateRecord -> liste.map { it as RestingHeartRateRecord }.sortedBy { it.time }
                .forEach { sb.append("${j(it.time)} ${h(it.time)} : ${it.beatsPerMinute}\n") }
            is HeartRateVariabilityRmssdRecord -> {
                val l = liste.map { it as HeartRateVariabilityRmssdRecord }.sortedBy { it.time }
                if (l.size <= 40) l.forEach { sb.append("${j(it.time)} ${h(it.time)} : ${r1(it.heartRateVariabilityMillis)} ms\n") }
                else {
                    sb.append("Jour | mesures | min | moy | max (ms)\n")
                    for ((d, g) in l.groupBy { jour(it.time) }.toSortedMap()) {
                        val v = g.map { it.heartRateVariabilityMillis }
                        sb.append("${d.format(fJour)} | ${v.size} | ${r0(v.min())} | ${r0(v.average())} | ${r0(v.max())}\n")
                    }
                }
            }
            is SleepSessionRecord -> {
                sb.append("Nuit | coucher → lever | durée | profond | léger | paradoxal | éveillé\n")
                liste.map { it as SleepSessionRecord }.sortedBy { it.startTime }.forEach { s ->
                    val tot = ChronoUnit.MINUTES.between(s.startTime, s.endTime)
                    fun m(vararg t: Int) = s.stages.filter { it.stage in t }.sumOf { ChronoUnit.MINUTES.between(it.startTime, it.endTime) }
                    val prof = m(SleepSessionRecord.STAGE_TYPE_DEEP)
                    val leg = m(SleepSessionRecord.STAGE_TYPE_LIGHT)
                    val rem = m(SleepSessionRecord.STAGE_TYPE_REM)
                    val ev = m(SleepSessionRecord.STAGE_TYPE_AWAKE, SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED, SleepSessionRecord.STAGE_TYPE_OUT_OF_BED)
                    sb.append("${j(s.endTime)} | ${h(s.startTime)} → ${h(s.endTime)} | ${duree(tot)} | ${prof} min | ${leg} min | ${rem} min | ${ev} min" +
                        (if (s.stages.isEmpty()) " (pas de phases)" else "") + "\n")
                }
            }
            is StepsRecord -> sommeParJour(sb, liste) { (it as StepsRecord).let { r -> r.startTime to r.count.toDouble() } }
            is ActiveCaloriesBurnedRecord -> sommeParJour(sb, liste, " kcal") { (it as ActiveCaloriesBurnedRecord).let { r -> r.startTime to r.energy.inKilocalories } }
            is TotalCaloriesBurnedRecord -> sommeParJour(sb, liste, " kcal") { (it as TotalCaloriesBurnedRecord).let { r -> r.startTime to r.energy.inKilocalories } }
            is DistanceRecord -> sommeParJour(sb, liste, " m") { (it as DistanceRecord).let { r -> r.startTime to r.distance.inMeters } }
            is FloorsClimbedRecord -> sommeParJour(sb, liste) { (it as FloorsClimbedRecord).let { r -> r.startTime to r.floors } }
            is HydrationRecord -> sommeParJour(sb, liste, " L") { (it as HydrationRecord).let { r -> r.startTime to r.volume.inLiters } }
            is OxygenSaturationRecord -> moyParJour(sb, liste, " %") { (it as OxygenSaturationRecord).let { r -> r.time to r.percentage.value } }
            is RespiratoryRateRecord -> moyParJour(sb, liste, " /min") { (it as RespiratoryRateRecord).let { r -> r.time to r.rate } }
            is BodyTemperatureRecord -> moyParJour(sb, liste, " °C") { (it as BodyTemperatureRecord).let { r -> r.time to r.temperature.inCelsius } }
            is WeightRecord -> liste.map { it as WeightRecord }.sortedBy { it.time }.forEach { sb.append("${j(it.time)} ${h(it.time)} : ${r1(it.weight.inKilograms)} kg\n") }
            is BodyFatRecord -> liste.map { it as BodyFatRecord }.sortedBy { it.time }.forEach { sb.append("${j(it.time)} ${h(it.time)} : ${r1(it.percentage.value)} %\n") }
            is HeightRecord -> liste.map { it as HeightRecord }.sortedBy { it.time }.forEach { sb.append("${j(it.time)} : ${String.format(Locale.FRENCH, "%.2f", it.height.inMeters)} m\n") }
            is Vo2MaxRecord -> liste.map { it as Vo2MaxRecord }.sortedBy { it.time }.forEach { sb.append("${j(it.time)} ${h(it.time)} : ${r1(it.vo2MillilitersPerMinuteKilogram)}\n") }
            is BloodPressureRecord -> liste.map { it as BloodPressureRecord }.sortedBy { it.time }.forEach {
                sb.append("${j(it.time)} ${h(it.time)} : ${r0(it.systolic.inMillimetersOfMercury)}/${r0(it.diastolic.inMillimetersOfMercury)}\n")
            }
            is ExerciseSessionRecord -> liste.map { it as ExerciseSessionRecord }.sortedBy { it.startTime }.forEach {
                sb.append("${j(it.startTime)} ${h(it.startTime)} | ${duree(ChronoUnit.MINUTES.between(it.startTime, it.endTime))} | type ${it.exerciseType}" +
                    (it.title?.let { t -> " « $t »" } ?: "") + "\n")
            }
            is SpeedRecord -> {
                val n = liste.sumOf { (it as SpeedRecord).samples.size }
                sb.append("${liste.size} enregistrements, $n mesures de vitesse\n")
            }
            else -> sb.append("${liste.size} enregistrements\n")
        }
        return sb.toString()
    }

    private fun sommeParJour(sb: StringBuilder, liste: List<Record>, unite: String = "", f: (Record) -> Pair<Instant, Double>) {
        liste.map(f).groupBy { jour(it.first) }.toSortedMap().forEach { (d, l) ->
            sb.append("${d.format(fJour)} : ${r0(l.sumOf { it.second })}$unite (${l.size} morceaux)\n")
        }
    }

    private fun moyParJour(sb: StringBuilder, liste: List<Record>, unite: String, f: (Record) -> Pair<Instant, Double>) {
        liste.map(f).groupBy { jour(it.first) }.toSortedMap().forEach { (d, l) ->
            val v = l.map { it.second }
            sb.append("${d.format(fJour)} : moy ${r1(v.average())}$unite (min ${r1(v.min())}, max ${r1(v.max())}, ${v.size} mesures)\n")
        }
    }
}
