export interface PressArticle {
  file: string;
  outlet: string;
  date: string;
  title: string;
  featured?: boolean;
  pdf?: boolean;
}

const PRESSE_DIR = "/images/04COMMUNICATION/PRESSE";

export const pressArticles: PressArticle[] = [
  {
    file: `${PRESSE_DIR}/est-republicain-2026-03-19.jpg`,
    outlet: "Est Républicain",
    date: "19 mars 2026",
    title: "Une famille sur les traces d'un aïeul tombé à Verdun en 1916",
    featured: true,
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2026-02-23.jpg`,
    outlet: "Est Républicain",
    date: "23 février 2026",
    title: "Phenixmeuse recueille la mémoire d'un soldat de la Grande Guerre",
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2026-02-12.jpg`,
    outlet: "Est Républicain",
    date: "12 février 2026",
    title: "L'association poursuit son travail de transmission",
    featured: true,
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2025-10-09.jpg`,
    outlet: "Est Républicain",
    date: "9 octobre 2025",
    title: "Prix de l'initiative mémorielle de l'Ordre national du Mérite",
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2025-08-10.jpg`,
    outlet: "Est Républicain",
    date: "10 août 2025",
    title: "La mémoire comme porte d'entrée à la découverte du département",
    featured: true,
  },
  {
    file: `${PRESSE_DIR}/revue-francaise-genealogie-2022-10.jpg`,
    outlet: "Revue Française de Généalogie",
    date: "octobre–novembre 2022",
    title: "Phénix Meuse fait revivre les Poilus",
    featured: true,
  },
  {
    file: `${PRESSE_DIR}/est-republicain-belleray-medaille.jpg`,
    outlet: "Est Républicain",
    date: "",
    title: "Belleray : trois familles de héros de Verdun à l'honneur",
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2021-11-retour-velo.jpg`,
    outlet: "Est Républicain",
    date: "novembre 2021",
    title: "Des familles dans les pas de leurs héros",
  },
  {
    file: `${PRESSE_DIR}/nouvelle-republique-2021-11-16.jpg`,
    outlet: "La Nouvelle République",
    date: "16 novembre 2021",
    title: "Georges Charron a retrouvé son vélo",
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2021-snu.jpg`,
    outlet: "Est Républicain",
    date: "2021",
    title: "Journée d'intégration pour six jeunes volontaires du SNU",
  },
  {
    file: `${PRESSE_DIR}/est-republicain-2021-01-29.pdf`,
    outlet: "Est Républicain",
    date: "29 janvier 2021",
    title: "Article du 29 janvier 2021",
    pdf: true,
  },
];

/** Articles mis en avant sur la page d'accueil. */
export const featuredPress = pressArticles.filter((a) => a.featured);
