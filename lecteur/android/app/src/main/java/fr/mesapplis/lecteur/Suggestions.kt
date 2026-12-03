package fr.mesapplis.lecteur

import android.view.Gravity
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView

/** Petites pochettes sous la lecture en cours : un appui met le titre « à la suite » dans la file. */
class SuggestionsAdaptateur(private val clic: (Piste) -> Unit) : RecyclerView.Adapter<SuggestionsAdaptateur.Case>() {
    var pistes: List<Piste> = emptyList()

    inner class Case(val vue: LinearLayout, val pochette: ImageView, val titre: TextView) : RecyclerView.ViewHolder(vue) {
        init {
            vue.setOnClickListener {
                val p = bindingAdapterPosition
                if (p != RecyclerView.NO_POSITION) pistes.getOrNull(p)?.let(clic)
            }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): Case {
        val ctx = parent.context
        val d = ctx.resources.displayMetrics.density
        val pochette = ImageView(ctx).apply {
            layoutParams = LinearLayout.LayoutParams((62 * d).toInt(), (62 * d).toInt())
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundResource(R.drawable.bg_pochette)
            clipToOutline = true
        }
        val titre = TextView(ctx).apply {
            layoutParams = LinearLayout.LayoutParams((70 * d).toInt(), ViewGroup.LayoutParams.WRAP_CONTENT)
            gravity = Gravity.CENTER_HORIZONTAL
            textSize = 10.5f
            maxLines = 2
            ellipsize = android.text.TextUtils.TruncateAt.END
            setLineSpacing(0f, 0.9f)
            setTextColor(ContextCompat.getColor(ctx, R.color.texte))
            setPadding(0, (3 * d).toInt(), 0, 0)
        }
        val vue = LinearLayout(ctx).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding((3 * d).toInt(), (4 * d).toInt(), (3 * d).toInt(), 0)
            layoutParams = RecyclerView.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.MATCH_PARENT)
            setBackgroundResource(android.R.drawable.list_selector_background)
            addView(pochette); addView(titre)
        }
        return Case(vue, pochette, titre)
    }

    override fun getItemCount() = pistes.size

    override fun onBindViewHolder(h: Case, position: Int) {
        val p = pistes[position]
        h.titre.text = Traduction.titre(p.titre)
        Pochettes.charger(h.pochette, p.uri, Emplacement(p.volume, p.dossier, p.nom), p.titre, 144)
    }
}
