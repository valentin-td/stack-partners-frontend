// src/constants/tarifsStack.js
// Source autonome des tarifs officiels STACK pour build isole Render

export const TARIFS_STACK = {
  ESSENTIAL: {
    code: 'ESSENTIAL',
    nom: 'Essentiel',
    facturation: 'ANNUEL_UNIQUEMENT',
    prix_mensuel: 49.17,
    prix_annuel: 590,
    prix_affiche: '590 €/an (49,17 €/mois)',
    sms_inclus_mois: 0,
    max_employes: 2,
    tpe_inclus: true,
    planity_ref_mensuel: 269.0,
    planity_nom: 'Planity Solo (269 €)',
    description: 'Paiement annuel 590 € · TPE T600 mis à disposition 0 € · 0 SMS inclus'
  },
  PRO: {
    code: 'PRO',
    nom: 'Pro',
    badge: 'Le plus choisi',
    facturation: 'MENSUEL_OU_ANNUEL',
    prix_mensuel: 69,
    prix_annuel: 690,
    prix_affiche: '69 €/mois ou 690 €/an (57,50 €/mois)',
    sms_inclus_mois: 250,
    max_employes: 6,
    tpe_inclus: true,
    planity_ref_mensuel: 289.0,
    planity_nom: 'Planity Standard (289 €)',
    description: 'Rappels RDV & avis Google SMS inclus · TPE T600 inclus'
  },
  PREMIUM: {
    code: 'PREMIUM',
    nom: 'Premium',
    facturation: 'MENSUEL_OU_ANNUEL',
    prix_mensuel: 99,
    prix_annuel: 990,
    prix_affiche: '99 €/mois ou 990 €/an (82,50 €/mois)',
    sms_inclus_mois: 500,
    max_employes: 999,
    tpe_inclus: true,
    planity_ref_mensuel: 339.0,
    planity_nom: 'Planity Équipe (339 €)',
    description: 'Pack complet 500 SMS/mois · IA, comptabilité auto & TPE T600 inclus'
  }
};

export const CONDITIONS_STACK = {
  engagement: 'Engagement 12 mois',
  garantie: '14 jours satisfait ou remboursé',
  tpe: 'TPE T600 mis à disposition (0 € pour le salon, propriété de STACK la 1re année)',
  tva: 'TVA non applicable, art. 293 B du CGI',
  resume: 'Engagement 12 mois · 14 jours satisfait ou remboursé · TPE T600 mis à disposition (0 € pour le salon, propriété de STACK la 1re année) · TVA non applicable, art. 293 B du CGI'
};

export function normaliserCodePlanStack(plan) {
  const up = String(plan || 'PRO').trim().toUpperCase();
  if (up === 'ESSENTIAL' || up === 'ESSENTIEL' || up === 'SOLO') return 'ESSENTIAL';
  if (up === 'PREMIUM' || up === 'ULTIMATE' || up === 'ENTERPRISE') return 'PREMIUM';
  return 'PRO';
}

export function calculerRoiSalon({
  coutMensuelActuel = 180,
  lapinsParMois = 6,
  panierMoyen = 45,
  planStack = 'PRO',
  tauxReductionLapins = 0.8
} = {}) {
  const code = normaliserCodePlanStack(planStack);
  const tarif = TARIFS_STACK[code] || TARIFS_STACK.PRO;
  const coutActuel = Math.max(0, Number(coutMensuelActuel) || 0);
  const lapins = Math.max(0, Number(lapinsParMois) || 0);
  const panier = Math.max(0, Number(panierMoyen) || 0);
  const reduction = Math.min(1, Math.max(0, Number(tauxReductionLapins) || 0.8));

  const coutStackMensuel = Number(tarif.prix_mensuel);
  const economieDirecteMensuelle = Math.round((coutActuel - coutStackMensuel) * 100) / 100;
  const economieDirecteAnnuelle = Math.round(economieDirecteMensuelle * 12);

  const caRecupereMensuel = Math.round(lapins * panier * reduction * 100) / 100;
  const caRecupereAnnuel = Math.round(caRecupereMensuel * 12);

  const gainNetMensuel = Math.round((economieDirecteMensuelle + caRecupereMensuel) * 100) / 100;
  const gainNetAnnuel = Math.round(economieDirecteAnnuelle + caRecupereAnnuel);

  return {
    plan_code: code,
    plan_nom: tarif.nom,
    prix_stack_mensuel: coutStackMensuel,
    prix_stack_annuel: tarif.prix_annuel,
    prix_stack_affiche: tarif.prix_affiche,
    cout_mensuel_actuel: coutActuel,
    lapins_par_mois: lapins,
    panier_moyen: panier,
    economie_directe_mensuelle: economieDirecteMensuelle,
    economie_directe_annuelle: economieDirecteAnnuelle,
    ca_recupere_mensuel: caRecupereMensuel,
    ca_recupere_annuel: caRecupereAnnuel,
    gain_net_mensuel: gainNetMensuel,
    gain_net_annuel: gainNetAnnuel
  };
}
