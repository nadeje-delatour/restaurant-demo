# Spec — Suivi de commande en direct

| | |
|---|---|
| **Statut** | Draft v2 — à valider |
| **Dernière mise à jour** | 2 déc. 2026 |
| **Produit** | `restaurant-demo` (« roofood », app de commande style Deliveroo) |
| **Epic** | Expérience post-paiement |
| **Product Doc / discovery** | ⚠️ À lier — aucun Product Doc n'a été fourni pour cette spec |

> Document vivant : à mettre à jour au fil de l'évolution de la fonctionnalité.

---

## 1. Contexte et User Persona

**Le problème.** Aujourd'hui, après un paiement réussi, l'utilisateur voit un écran statique « Payment Successful! » (numéro de commande, récap, total payé) et un bouton « Start New Order ». Le parcours s'arrête au moment où, dans une app de livraison, l'attente commence : l'utilisateur n'a aucune visibilité sur l'avancement de sa commande.

**Pour qui.** Le client qui vient de payer sa commande et attend sa livraison.

**Pourquoi c'est important.** Rendre visible l'avancement de la commande (étape en cours, temps restant) pour que l'utilisateur sache où en est sa commande et quand elle arrivera, et que le prototype couvre le parcours de bout en bout, de la commande à la livraison.

**KPI visé.** ⚠️ À confirmer depuis le Product Doc (non fourni). Ne pas en inventer : la section Tracking propose des events, à relier au KPI une fois celui-ci connu.

---

## 2. User Stories

**Feature : suivi de commande en direct**

- **US1 — Voir l'avancement.** En tant que client qui vient de payer, quand mon paiement est validé, je veux voir à quelle étape en est ma commande (Confirmée → En préparation → En livraison → Livrée), afin de savoir ce qui se passe sans me poser de questions.
- **US2 — Savoir quand ça arrive.** En tant que client en attente, quand je consulte le suivi, je veux voir le temps restant et l'heure d'arrivée estimée, afin de m'organiser.
- **US3 — Visualiser la livraison.** En tant que client en attente, quand ma commande est en livraison, je veux voir le livreur avancer sur une carte, afin de me rassurer sur sa progression.
- **US4 — Retrouver mon suivi.** En tant que client qui a fermé l'écran de suivi, quand je reviens sur l'app, je veux pouvoir rouvrir le suivi de ma commande en cours, afin de ne pas perdre l'information.
- **US5 — Clore la commande.** En tant que client livré, quand ma commande est marquée livrée, je veux pouvoir démarrer une nouvelle commande, afin de reprendre le parcours normal.

**Utilisateurs internes.** Le suivi est entièrement simulé côté client : aucun restaurant, livreur ou back-office ne fait avancer les étapes. Il n'y a donc pas d'utilisateur interne dans ce périmètre. ⚠️ À confirmer : si le prototype doit plus tard être piloté par l'équipe (ex. faire avancer une étape à la main pendant une démo), il faudra une story dédiée.

---

## 3. Releases

| Release | Contenu | Stories |
|---|---|---|
| **R1 — MVP** | L'écran de succès statique est remplacé par une timeline 4 étapes qui avance toute seule, avec compte à rebours et heure d'arrivée estimée. Récap de commande conservé. Fermer l'écran termine le suivi (comme aujourd'hui). | US1, US2, US5 |
| **R2** | Fausse carte avec livreur animé pendant la livraison. | US3 |
| **R3** | Pastille de suivi dans le header pour rouvrir le suivi après fermeture. | US4 |

Le MVP livre l'essentiel de la valeur (savoir où en est la commande et quand elle arrive) sans la carte ni la réouverture.

---

## 4. Acceptance Criteria

### US1 — Voir l'avancement
- **AC1.1** GIVEN un paiement valide, WHEN l'écran « Processing your payment… » se termine, THEN l'écran de suivi s'affiche à l'étape « Order confirmed », avec la mention « Payment successful ».
- **AC1.2** GIVEN l'écran de suivi ouvert, WHEN 5 s / 20 s / 50 s se sont écoulées depuis la validation du paiement, THEN l'étape affichée est respectivement « Preparing your food » / « On its way » / « Delivered » (tolérance ±1 s), sans action de l'utilisateur.
- **AC1.3** GIVEN une étape en cours, THEN les étapes passées sont marquées comme terminées avec leur heure (HH:MM), l'étape en cours est mise en avant, les étapes futures sont grisées.
- **AC1.4** GIVEN l'écran de suivi, WHEN j'ouvre le récap, THEN je vois le numéro de commande (DL-xxxxx), les articles, quantités et le total payé — identiques à ce que j'ai payé, alors que le panier a été vidé.
- **AC1.5** GIVEN un lecteur d'écran, WHEN l'étape change, THEN le nouveau statut est annoncé une fois (le compte à rebours, lui, n'est pas annoncé chaque seconde).

### US2 — Savoir quand ça arrive
- **AC2.1** GIVEN l'écran de suivi ouvert, THEN un compte à rebours `m:ss` affiche le temps restant avant livraison et diminue chaque seconde.
- **AC2.2** GIVEN l'écran de suivi, THEN « Estimated arrival HH:MM » est affiché, égal à l'heure de validation du paiement + durée totale.
- **AC2.3** GIVEN la commande livrée, THEN le compte à rebours est remplacé par « Delivered at HH:MM » et n'affiche jamais de valeur négative.

### US3 — Visualiser la livraison (R2)
- **AC3.1** GIVEN les étapes « Order confirmed » et « Preparing your food », THEN le livreur est positionné au restaurant sur la carte.
- **AC3.2** GIVEN l'étape « On its way », THEN le livreur avance de façon continue (sans saut) du restaurant vers le domicile, proportionnellement au temps écoulé dans l'étape.
- **AC3.3** GIVEN l'étape « Delivered », THEN le livreur est au domicile.

### US4 — Retrouver mon suivi (R3)
- **AC4.1** GIVEN une commande non livrée, WHEN je ferme l'écran de suivi (bouton « Close », clic hors de la fenêtre ou Échap), THEN une pastille apparaît dans le header à la place de « Delivery in 25–35 min », avec l'étape en cours et le temps restant.
- **AC4.2** GIVEN la pastille visible, WHEN je clique dessus, THEN l'écran de suivi se rouvre à l'étape correspondant au temps réellement écoulé.
- **AC4.3** GIVEN la commande livrée et l'écran fermé, THEN la pastille disparaît et le header affiche à nouveau « Delivery in 25–35 min ».

### US5 — Clore la commande
- **AC5.1** GIVEN une commande non livrée, THEN le seul bouton disponible est « Close ».
- **AC5.2** GIVEN la commande livrée, THEN un message « Enjoy your meal! » et un bouton « Start New Order » s'affichent ; WHEN je clique, THEN l'écran se ferme et je reviens au menu avec un panier vide.

### Transverses
- **ACT.1** GIVEN un écran de 375 px de large, THEN timeline, compte à rebours (et carte en R2) sont lisibles sans scroll horizontal.
- **ACT.2** GIVEN l'option système « réduire les animations », THEN aucune animation en boucle n'est jouée ; l'information (étape, position du livreur) reste à jour.

---

## 5. Management Rules

- **MR1 — Étapes.** 4 étapes, toujours dans cet ordre, sans retour en arrière ni saut : `Order confirmed` → `Preparing your food` → `On its way` → `Delivered`. Libellés en anglais, comme le reste de l'app.
- **MR2 — Point de départ.** Le suivi démarre (t = 0) au moment où le paiement est validé, c'est-à-dire à la fin de l'écran « Processing ».
- **MR3 — Durées (démo).** Confirmed : 0–5 s · Preparing : 5–20 s · On its way : 20–50 s · Delivered : à partir de 50 s. Durée totale 50 s. Ces durées sont compressées pour la démo et doivent être modifiables à un seul endroit.
- **MR4 — Source de vérité = le temps écoulé.** L'étape, le temps restant et la position du livreur dépendent uniquement du temps écoulé depuis t = 0. Fermer/rouvrir l'écran, changer d'onglet ou mettre l'ordinateur en veille ne doit ni figer ni réinitialiser le suivi.
- **MR5 — Formats.** Temps restant au format `m:ss`, arrondi à la seconde supérieure, minimum `0:00`. Heures au format 24 h `HH:MM`, heure locale.
- **MR6 — Une seule commande suivie.** Il n'y a au plus qu'une commande en suivi à la fois.
- **MR7 — Panier.** Le panier est vidé dès la validation du paiement ; le récap du suivi affiche la commande payée, pas le panier.
- **MR8 — Fermeture.** Pendant « Processing », la fenêtre ne peut pas être fermée (règle existante inchangée). Pendant le suivi, elle peut l'être.
- **MR9 — Carte.** La carte est illustrative (pas de vraie carte, pas de géolocalisation, pas de service externe). Elle est décorative pour les technologies d'assistance : l'information passe par la timeline texte.

---

## 6. Edge Cases

- **Si** l'utilisateur ferme le suivi avant la livraison **alors** : en R1, le suivi est terminé (comportement actuel) ; à partir de R3, la commande continue d'avancer et reste accessible via la pastille du header.
- **Si** l'utilisateur change d'onglet ou met l'ordinateur en veille pendant le suivi **alors**, à son retour, l'étape affichée correspond au temps réellement écoulé (MR4), y compris « Delivered » si les 50 s sont passées.
- **Si** l'utilisateur rouvre le suivi après la fin de la livraison (R3, avant d'avoir cliqué « Start New Order ») **alors** l'écran affiche directement « Delivered » avec l'heure de livraison.
- **Si** l'utilisateur passe une nouvelle commande alors qu'une commande est encore en suivi (possible à partir de R3) **alors** la nouvelle commande remplace l'ancienne dans le suivi (MR6).
- **Si** l'utilisateur recharge la page pendant le suivi **alors** le suivi est perdu, comme le panier aujourd'hui (hors périmètre, cf. section 10).
- **Si** l'utilisateur clique plusieurs fois rapidement sur « Start New Order » ou sur la pastille **alors** une seule action est prise en compte (pas d'écran ouvert en double).

---

## 7. Designs et Workflow

- **Design / prototype :** ⚠️ à lier (aucune maquette fournie).
- **Référence existante :** l'écran « Payment Successful! » actuel (récap, numéro de commande, bouton « Start New Order »), à conserver dans l'esprit.

Structure de l'écran de suivi, de haut en bas : confirmation de paiement + titre de l'étape → compte à rebours et heure d'arrivée → carte (R2) → timeline 4 étapes → récap repliable → bouton d'action.

```
Panier ──Place Order──▶ Summary ──▶ Card ──Pay──▶ Processing (2 s)
                                                     │
                                                     ▼
                         ┌──────────── Suivi ─────────────┐
                         │ Confirmed → Preparing →        │
                         │ On its way → Delivered         │
                         └───┬────────────────────────┬───┘
                    Close (avant livraison)   Start New Order (après)
                             │                        │
                             ▼                        ▼
                   Menu + pastille (R3) ──clic──▶ Suivi    Menu, panier vide
```

---

## 8. Tracking

⚠️ Le KPI n'étant pas défini (cf. section 1), ces events sont une proposition à valider. Le projet n'a pas encore d'outil d'analytics.

| Event | Trigger | Propriétés clés | Métrique servie |
|---|---|---|---|
| `order_tracking_viewed` | Affichage de l'écran de suivi (première ouverture et réouvertures) | `order_number`, `stage`, `is_reopen` | Taux de commandes payées dont le suivi est consulté |
| `order_tracking_closed` | Fermeture de l'écran de suivi | `order_number`, `stage`, `seconds_remaining` | Part des utilisateurs qui quittent avant la livraison |
| `order_tracking_reopened` (R3) | Clic sur la pastille du header | `order_number`, `stage` | Taux de réouverture (l'utilisateur revient-il suivre sa commande ?) |

---

## 9. Rollout plan

| Phase | Audience | Timing | État |
|---|---|---|---|
| **Alpha** | Équipe produit, en local | ⚠️ à définir | R1 complète, durées de démo |
| **Beta** | Groupe de la promo, via un lien de preview | ⚠️ à définir | R1 + R2 |
| **Stable** | Version déployée de l'app (branche `main`) | ⚠️ à définir | R1 + R2 + R3 |

---

## 10. Testing plan

**Cœur fonctionnel (bloquant pour la release)**
- Parcours complet : ajout au panier → paiement → suivi jusqu'à « Delivered » → « Start New Order ».
- Chaque acceptance criterion de la release concernée est vérifié manuellement.
- Paiement invalide : aucune régression sur les règles existantes (carte invalide, date expirée, bouton Pay désactivé).

**Robustesse**
- Changement d'onglet 30 s pendant le suivi, puis retour (MR4).
- Fermer / rouvrir à chaque étape (R3).
- Nouvelle commande pendant un suivi en cours (R3).

**UX**
- Mobile 375 px et desktop.
- Option « réduire les animations » activée.
- Lecteur d'écran (VoiceOver) : annonce des changements d'étape.

**Events** — une fois l'analytics en place : vérifier que chaque event de la section 8 part une seule fois, au bon moment, avec les bonnes propriétés.

---

## Hors périmètre

- Conserver le suivi après rechargement de la page.
- Infos livreur (nom, photo, appel).
- Durées réalistes (25–35 min, alignées sur l'ETA du header).
- Notifications (push, e-mail, SMS).

## Questions ouvertes

1. Où est le Product Doc / la discovery à laquelle rattacher cette spec, et quel est le KPI visé ?
2. 50 s de durée totale convient-il pour une démo, ou faut-il plus court ?
3. Faut-il assumer l'écart entre l'ETA marketing du header (« 25–35 min ») et la durée compressée de la démo ?
4. Existe-t-il une maquette ou un prototype à lier en section 7 ?
