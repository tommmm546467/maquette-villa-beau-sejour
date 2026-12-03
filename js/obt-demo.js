/* Villa Beau Séjour : données de démonstration pour le panneau de réservation OBT.
 *
 * Le panneau est le vrai script de l'application (obt-gestion.com/blocks/obt-booking.js), le même que
 * sur le site de T'Nature. La villa n'a pas de compte dans l'application : ce fichier répond à sa place,
 * dans le navigateur, pour une adresse factice (DEMO_API). Rien n'est lu dans l'application et rien n'y est
 * écrit ; la demande finale n'est envoyée nulle part.
 *
 * Prix relevés le 01/12/2026 sur sa fiche à l'office de tourisme (_recherche/textes/prix-releves.txt) :
 * « Nuitée : 43 € (unique) », caution 100 € par personne, ménage de fin de séjour à partir de 90 €,
 * draps 35 € (lit double) et 30 € (lit simple), linge de toilette de 5 à 10 €.
 * Lecture retenue pour la démonstration : 43 € par personne et par nuit (à confirmer avec Arlette).
 * Dates prises : un exemple. L'office annonce une ouverture du 24/04 au 30/06/2027 : à régler avec elle.
 */
(function () {
  "use strict";
  var DEMO_API = "https://demo-villabeausejour.obt.invalid";
  var DEMO_ENVOI = "https://demo-villabeausejour.obt.invalid/envoi";

  var JOUR = 86400000;
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  var date = function (s) { return new Date(s + "T00:00:00Z"); };
  var auj = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
  var an = auj.getUTCFullYear();
  var plus = function (n) { return iso(new Date(auj.getTime() + n * JOUR)); };

  var PAR_PERSONNE_NUIT = 4300; // 43 € la nuitée, comptée par personne

  var IMG = "assets/img/";
  var LOGEMENTS = [
    { id: "villa", name: "La Villa Beau Séjour, toute la maison", kind: "gite", capacity: 11, minNights: 1, contains: [], image: IMG + "facade.jpg",
      note: "5 chambres : 3 lits doubles et 5 lits simples, 2 salles de bain, 170 m²" },
  ];

  // Dates prises : un exemple (le vrai calendrier les remplacera à la mise en service)
  var PRIS = { villa: [{ start: plus(6), end: plus(9) }, { start: plus(19), end: plus(26) }] };
  [an, an + 1].forEach(function (a) {
    PRIS.villa.push({ start: a + "-02-13", end: a + "-02-20" }, { start: a + "-07-11", end: a + "-07-25" }, { start: a + "-08-08", end: a + "-08-15" });
  });

  var OPTIONS = [
    { id: "draps-double", name: "Draps pour un lit double", priceCents: 3500, unit: "libre", qtyMin: 1, qtyMax: 3, unitLabel: "par lit" },
    { id: "draps-simple", name: "Draps pour un lit simple", priceCents: 3000, unit: "libre", qtyMin: 1, qtyMax: 5, unitLabel: "par lit" },
    { id: "linge", name: "Linge de toilette", priceCents: 500, unit: "libre", qtyMin: 1, qtyMax: 11, unitLabel: "le lot, de 5 à 10 €" },
    { id: "menage", name: "Ménage de fin de séjour (à partir de 90 €)", priceCents: 9000, unit: "sejour" },
    { id: "lit-bebe", name: "Lit bébé", priceCents: 0, unit: "sejour" },
    { id: "chaise-haute", name: "Chaise haute", priceCents: 0, unit: "sejour" },
  ].map(function (o) {
    var x = { id: o.id, name: o.name, priceCents: o.priceCents, unit: o.unit, logementIds: [], appliesTo: "all",
      minGuests: null, minNights: null, included: false, mandatory: false, maxGuests: null, maxNights: null,
      periodStart: null, periodEnd: null, includedGuests: null, adultsOnly: false };
    if (o.unit === "libre") { x.qtyMin = o.qtyMin; x.qtyMax = o.qtyMax; x.unitLabel = o.unitLabel; }
    return x;
  });

  var CONDITIONS = [
    { id: "linge", title: "Draps et serviettes", body: "Le séjour se loue sans draps ni serviettes : apportez votre linge ou louez-le pour tout le séjour avec les options ci-dessus." },
    { id: "caution", title: "Caution et état des lieux", body: "Une caution de 100 € par personne, avec un état des lieux à l’arrivée et au départ." },
    { id: "paiement", title: "Paiement", body: "En espèces, par virement ou avec Apple Pay." },
    { id: "taxe", title: "Taxe de séjour", body: "En plus du séjour : la taxe de séjour de la commune, par personne majeure et par nuit." },
  ];
  var QUESTIONS = [
    { id: "heure", label: "À quelle heure pensez-vous arriver ?" },
    { id: "groupe", label: "Qui vient ? Une famille, des amis, plusieurs familles ?" },
    { id: "bebe", label: "Avez-vous un enfant de moins de 3 ans (lit bébé, chaise haute) ?" },
  ];

  var nuits = function (a, b) { return Math.round((date(b) - date(a)) / JOUR); };
  var chevauche = function (a, b, r) { return a < r.end && r.start < b; };
  var byId = function (id) { return LOGEMENTS.filter(function (l) { return l.id === id; })[0]; };
  var libre = function (l, a, b) { return !PRIS[l.id].some(function (r) { return chevauche(a, b, r); }); };

  // prix de chaque nuit : 43 € par personne
  function prixNuits(l, a, b, g) {
    var t = [];
    for (var i = 0; i < nuits(a, b); i++) t.push({ date: iso(new Date(date(a).getTime() + i * JOUR)), priceCents: PAR_PERSONNE_NUIT * g });
    return t;
  }
  var somme = function (t) { return t.reduce(function (s, x) { return s + x.priceCents; }, 0); };

  function planning() {
    return { hidden: false, today: iso(auj), privacyUrl: null, questions: QUESTIONS, conditions: CONDITIONS, options: OPTIONS,
      logements: LOGEMENTS.map(function (l) {
        return { id: l.id, name: l.name, kind: l.kind, capacity: l.capacity, note: l.note, image: new URL(l.image, location.href).href,
          minNights: l.minNights, minStays: [], contains: l.contains, occupied: PRIS[l.id] };
      }) };
  }

  function disponibilites(p) {
    var a = p.get("start"), b = p.get("end"), g = +p.get("guests") || 1, n = nuits(a, b);
    return { hidden: false, nights: n, guests: g, logements: LOGEMENTS.map(function (l) {
      var ok = libre(l, a, b), assez = n >= l.minNights, place = g <= l.capacity;
      return { id: l.id, name: l.name, kind: l.kind, capacity: l.capacity, note: l.note, image: new URL(l.image, location.href).href,
        fits: place, minNights: l.minNights, available: ok && assez,
        reason: !ok ? "occupe" : !assez ? "nuits_minimum" : !place ? "places" : null,
        accommodationCents: ok && assez ? somme(prixNuits(l, a, b, Math.min(g, l.capacity))) : null };
    }) };
  }

  function devis(p) {
    var ids = (p.get("logement") || "").split(",").filter(Boolean), a = p.get("start"), b = p.get("end");
    var g = +p.get("guests") || 1, enfants = +p.get("children") || 0, n = nuits(a, b);
    var choisis = ids.map(byId).filter(Boolean);
    var dispo = choisis.length > 0 && choisis.every(function (l) { return libre(l, a, b) && n >= l.minNights; });
    var places = choisis.reduce(function (s, l) { return s + l.capacity; }, 0);
    var lignes = [], nuitees = {};
    choisis.forEach(function (l) {
      var t = prixNuits(l, a, b, Math.min(g, l.capacity));
      t.forEach(function (x) { nuitees[x.date] = (nuitees[x.date] || 0) + x.priceCents; });
      lignes.push({ id: l.id, name: l.name, accommodationCents: somme(t) });
    });
    var hebergement = lignes.reduce(function (s, x) { return s + x.accommodationCents; }, 0);
    var voulues = {};
    (p.get("options") || "").split(",").filter(Boolean).forEach(function (t) { var x = t.split(":"); voulues[x[0]] = +x[1] || 1; });
    var extras = OPTIONS.filter(function (o) { return voulues[o.id]; }).map(function (o) {
      var q = o.unit === "libre" ? voulues[o.id] : o.unit === "sejour" ? 1 : o.unit === "personne" ? g : o.unit === "personne_nuit" ? g * n : n;
      return { id: o.id, name: o.name, unit: o.unit, quantity: q, unitPriceCents: o.priceCents, totalCents: o.priceCents * q };
    });
    return { hidden: false, available: dispo && g <= places, nights: n, guests: g, children: enfants,
      minNights: 1, capacity: places,
      nightly: Object.keys(nuitees).sort().map(function (d) { return { date: d, priceCents: nuitees[d] }; }),
      lines: lignes, accommodationCents: hebergement, extras: extras,
      totalCents: hebergement + extras.reduce(function (s, e) { return s + e.totalCents; }, 0) };
  }

  var repondre = function (corps) {
    return Promise.resolve(new Response(JSON.stringify(corps), { status: 200, headers: { "Content-Type": "application/json" } }));
  };
  var vraiFetch = window.fetch.bind(window);
  window.fetch = function (entree, init) {
    var url = typeof entree === "string" ? entree : entree && entree.url;
    if (!url || url.indexOf(DEMO_API) !== 0) return vraiFetch(entree, init);
    var u = new URL(url);
    // Démonstration : la demande et l'e-mail ne partent nulle part, le visiteur voit simplement « Merci »
    if (url.indexOf(DEMO_ENVOI) === 0 || /\/requests$/.test(u.pathname)) return repondre({ success: true, demo: true });
    if (/\/image\//.test(u.pathname)) return vraiFetch(entree, init);
    if (/\/planning$/.test(u.pathname)) return repondre(planning());
    if (/\/availability$/.test(u.pathname)) return repondre(disponibilites(u.searchParams));
    if (/\/quote$/.test(u.pathname)) return repondre(devis(u.searchParams));
    return Promise.resolve(new Response("{}", { status: 404 }));
  };
})();
