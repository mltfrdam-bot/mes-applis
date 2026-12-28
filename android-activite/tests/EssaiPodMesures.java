package fr.mesapplis.activite;
import java.io.File;
/** 📐 mesures brutes du Pod entre deux instants. Arguments : fichier, de, a. */
public class EssaiPodMesures { public static void main(String[] a) { System.out.print(Pod.mesures(new File(a[0]), Long.parseLong(a[1]), Long.parseLong(a[2]))); } }
