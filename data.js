/* =========================================================================
   Cogno Practical Quiz - question bank
   Built from the doctor's practical sheet (the red text in the sheet is the
   answer key). Images are the drawings / photos extracted from that sheet.
   ========================================================================= */

const TESTS = {
    alk: { label: "Mayer's and Vitali-Morin's test (Alkaloids)" },
    sap: { label: "Froth test (Saponins)" },
    anth: { label: "Borntrager's test (Anthraquinones)" },
    flav: { label: "Powder with KOH gives a yellow colour (Flavonoids)" }
};

/* --- 1) Practical sheet: powdered fragments ------------------------------ */
const ELEMENT_ITEMS = [
    { n: 1,  img: "img/el1.png",  element: "Twins of calcium oxalate",                    drug: "Hyoscyamus leaves", test: "alk"  },
    { n: 2,  img: "img/el2.png",  element: "Styloids of calcium oxalate",                  drug: "Quillaia bark",     test: "sap"  },
    { n: 3,  img: "img/el3.png",  element: "Raphides of calcium oxalate",                  drug: "Squill leaves",     test: null   },
    { n: 4,  img: "img/el4.png",  element: "Unicellular hair covered with a warty cuticle", drug: "Senna leaves",     test: "anth" },
    { n: 5,  img: "img/el5.png",  element: "Crystal sheath",                               drug: "Senna leaves",      test: "anth" },
    { n: 6,  img: "img/el6.png",  element: "Branched hair",                                drug: "Hyoscyamus leaves", test: "alk"  },
    { n: 7,  img: "img/el7.png",  element: "Crystal layer",                                drug: "Datura leaves",     test: "alk"  },
    { n: 8,  img: "img/el8.png",  element: "T-shaped hair",                                drug: "Pyrethrum",         test: null   },
    { n: 9,  img: "img/el9.png",  element: "Labiaceous hair",                              drug: "Peppermint herb",   test: null   },
    { n: 10, img: "img/el10.png", element: "Non-glandular multicellular hair",             drug: "Datura leaves",     test: "alk"  },
    { n: 11, img: "img/el11.png", element: "Schizolysogenous gland",                       drug: "Buchu leaves",      test: "flav" },
    { n: 13, img: "img/el13.png", element: "Upper epidermal cells with diosmin crystals",  drug: "Buchu leaves",      test: "flav" },
    { n: 14, img: "img/el14.png", element: "Lower epidermal cells with diosmin crystals",  drug: "Buchu leaves",      test: "flav" },
    { n: 15, img: "img/el15.png", element: "Epidermal cells with paracytic stomata",       drug: "Senna leaves",      test: "anth" },
    { n: 16, img: "img/el16.png", element: "Lower epidermis with anisocytic stomata",      drug: "Hyoscyamus leaves", test: "alk"  },
    { n: 17, img: "img/el17.png", element: "Solanaceous hair",                             drug: "Datura leaves",     test: "alk"  }
];

/* --- 2) Morphology: dried leaves ---------------------------------------- */
const MORPH_ITEMS = [
    { img: "img/mf_datura.png",     name: "Datura leaves",     binomial: "Dried leaves of Datura stramonium",                       family: "Solanaceae" },
    { img: "img/mf_hyoscyamus.png", name: "Hyoscyamus leaves", binomial: "Dried leaves of Hyoscyamus muticus",                      family: "Solanaceae" },
    { img: "img/mf_senna.png",      name: "Senna leaves",      binomial: "Dried leaflets of Cassia acutifolia and Cassia angustifolia", family: "Leguminoseae" },
    { img: "img/mf_buchu.png",      name: "Buchu leaves",      binomial: "Dried leaves of Barosma betulina",                        family: "Rutaceae" },
    { img: "img/mf_mentha.png",     name: "Mentha leaves",     binomial: "Dried leaves of Mentha piperita",                         family: "Labiateae" },
    { img: "img/mf_rosemary.png",   name: "Rosemary leaves",   binomial: "Dried leaves of Rosmarinus officinalis",                  family: "Labiateae" },
    { img: "img/mf_eucalyptus.png", name: "Eucalyptus leaves", binomial: "Dried leaves of Eucalyptus globulus",                     family: "Myrtaceae" },
    { img: "img/mf_uvaursi.png",    name: "Uva ursi",          binomial: "Dried leaves of Arctostaphylos uva ursi",                 family: "Ericaceae" },
    { img: "img/mf_basil.png",      name: "Basil",             binomial: "Dried leaves of Ocimum basilicum",                        family: "Labiateae" }
];

/* --- helpers ------------------------------------------------------------- */
function seededRandom(seed) {
    let s = Math.abs(Math.floor(seed)) % 2147483647;
    if (s <= 0) s = 7;
    return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

function seededShuffle(list, seed) {
    const a = list.slice();
    const rnd = seededRandom(seed);
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
}

/* Build one question: options = correct + distractors, order shuffled. */
function makeQuestion(base, correct, distractors, seed) {
    const options = seededShuffle([correct].concat(distractors), seed);
    return {
        section: base.section,
        img: base.img,
        q: base.q,
        note: base.note,
        options: options,
        answer: options.indexOf(correct)
    };
}

/* --- practical sheet questions ------------------------------------------ */
function buildPracticalQuestions() {
    const out = [];
    const drugs = [];
    ELEMENT_ITEMS.forEach(function (it) { if (drugs.indexOf(it.drug) === -1) drugs.push(it.drug); });

    ELEMENT_ITEMS.forEach(function (it) {
        /* Which element is this? */
        const sameDrug = ELEMENT_ITEMS.filter(function (x) { return x.n !== it.n && x.drug === it.drug; })
            .map(function (x) { return x.element; });
        const otherEls = ELEMENT_ITEMS.filter(function (x) { return x.n !== it.n && x.drug !== it.drug; })
            .map(function (x) { return x.element; });
        const elDistractors = seededShuffle(sameDrug, it.n * 3).concat(seededShuffle(otherEls, it.n * 5)).slice(0, 3);

        out.push(makeQuestion({
            section: "practical",
            img: it.img,
            q: "This fragment was seen in the powder of <b>" + it.drug + "</b>. Which element is it?",
            note: "<b>" + it.element + "</b> &mdash; found in " + it.drug + "."
        }, it.element, elDistractors, it.n * 11));

        /* Which drug is it found in? */
        const drugDistractors = seededShuffle(drugs.filter(function (d) { return d !== it.drug; }), it.n * 7).slice(0, 3);

        out.push(makeQuestion({
            section: "practical",
            img: it.img,
            q: "Which drug does the fragment in the picture come from?",
            note: "<b>" + it.drug + "</b> &mdash; the element is " + it.element + "."
        }, it.drug, drugDistractors, it.n * 13));
    });

    /* One test question per drug that the sheet gives a test for */
    const tested = [];
    ELEMENT_ITEMS.forEach(function (it) {
        if (!it.test || tested.indexOf(it.drug) !== -1) return;
        tested.push(it.drug);
        const correct = TESTS[it.test].label;
        const distractors = Object.keys(TESTS)
            .filter(function (k) { return k !== it.test; })
            .map(function (k) { return TESTS[k].label; });

        out.push(makeQuestion({
            section: "practical",
            img: null,
            q: "In the sheet, the powder of <b>" + it.drug + "</b> is identified by which test, and what does it prove?",
            note: "<b>" + it.drug + "</b>: " + correct + "."
        }, correct, distractors, tested.length * 17));
    });

    return out;
}

/* --- morphology questions ----------------------------------------------- */
function buildMorphQuestions() {
    const out = [];
    const names = MORPH_ITEMS.map(function (m) { return m.name; });
    const families = [];
    MORPH_ITEMS.forEach(function (m) { if (families.indexOf(m.family) === -1) families.push(m.family); });

    MORPH_ITEMS.forEach(function (m, i) {
        /* Which drug are these leaves? */
        out.push(makeQuestion({
            section: "morphology",
            img: m.img,
            q: "These dried leaves belong to which drug?",
            note: "<b>" + m.name + "</b> &mdash; " + m.binomial + ", Fam. " + m.family + "."
        }, m.name, seededShuffle(names.filter(function (n) { return n !== m.name; }), (i + 2) * 19).slice(0, 3), (i + 2) * 23));

        /* Which family? */
        out.push(makeQuestion({
            section: "morphology",
            img: m.img,
            q: "Which family do these leaves belong to?",
            note: "<b>" + m.family + "</b> &mdash; " + m.binomial + "."
        }, m.family, seededShuffle(families.filter(function (f) { return f !== m.family; }), (i + 3) * 29).slice(0, 3), (i + 3) * 31));

        /* Latin description -> which drug */
        out.push(makeQuestion({
            section: "morphology",
            img: null,
            q: "The sheet describes <b>" + m.binomial + "</b>. Which drug is this?",
            note: "<b>" + m.name + "</b> &mdash; Fam. " + m.family + "."
        }, m.name, seededShuffle(names.filter(function (n) { return n !== m.name; }), (i + 4) * 37).slice(0, 3), (i + 4) * 41));
    });

    return out;
}

const PRACTICAL_QUESTIONS = buildPracticalQuestions();
const MORPH_QUESTIONS = buildMorphQuestions();

/* Mixed quiz: alternate the two sections so neither runs in a block */
const ALL_QUESTIONS = (function () {
    const out = [];
    const a = PRACTICAL_QUESTIONS.slice();
    const b = MORPH_QUESTIONS.slice();
    while (a.length || b.length) {
        if (a.length) out.push(a.shift());
        if (a.length) out.push(a.shift());
        if (b.length) out.push(b.shift());
    }
    return out;
})();

const QUIZZES = {
    practical: {
        key: "practical",
        title: "Practical sheet",
        subtitle: "16 powdered fragments: element, drug and test",
        questions: PRACTICAL_QUESTIONS,
        color: "green"
    },
    morphology: {
        key: "morphology",
        title: "Morphology",
        subtitle: "9 dried leaves: drug and family",
        questions: MORPH_QUESTIONS,
        color: "blue"
    },
    all: {
        key: "all",
        title: "Everything",
        subtitle: "Both parts, mixed",
        questions: ALL_QUESTIONS,
        color: "purple"
    }
};
