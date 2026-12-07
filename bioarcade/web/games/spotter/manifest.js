/* Slide Spotter manifest: cell types and the micrograph slides that show them.
 * Loaded by index.html BEFORE games/spotter.js (a .js file, not JSON, so it also works from file://).
 *
 * SPOTTER_TYPES[id] = {
 *   name:       answer text shown on the buttons
 *   group:      "blood" | "tissue" | "other"   (Blood smear mode = blood, Tissues = tissue, Everything = all)
 *   tier:       1 | 2 | 3  (optional, default 1): the level at which this type starts appearing
 *   tell:       one line naming the key identifying feature (shown after each answer)
 *   lookalikes: ids of types that are easy to confuse with it (used first as wrong answers)
 * }
 *
 * SPOTTER_SLIDES[i] = {
 *   file:   path relative to games/spotter/, e.g. "img/neutrophil-01.jpg"
 *   type:   an id from SPOTTER_TYPES
 *   group:  optional, defaults to the type's group
 *   stain:  shown above the answers, e.g. "Wright–Giemsa", "H&E", "Toluidine blue"
 *   tell:   optional, overrides the type's tell for this image
 *   hx, hy: optional centre of the cell to identify, as fractions (0–1) of image width and height
 *   hr:     optional radius of the target circle, as a fraction of image WIDTH (default 0.06)
 *           omit hx/hy for a whole-field image (e.g. a tissue where every cell is the answer)
 *   credit: "Author, licence, source URL" (shown on the slide and in the image credits; required for CC images)
 * }
 * Slides whose image fails to load, or whose type is unknown, are skipped.
 */
window.SPOTTER_TYPES = {
  // ---- blood and bone marrow (Romanowsky stains: Wright, Giemsa, May-Grünwald-Giemsa) ----
  erythrocyte: { name: "Red blood cells", group: "blood", tier: 1, tell: "Anucleate biconcave discs: pink with a pale central pallor", lookalikes: ["sickle", "platelet", "plasmodium"] },
  neutrophil: { name: "Neutrophil", group: "blood", tier: 1, tell: "Nucleus of 3–5 lobes joined by thin strands; pale pink cytoplasm with fine granules", lookalikes: ["band", "eosinophil", "monocyte"] },
  band: { name: "Band neutrophil", group: "blood", tier: 3, tell: "Unsegmented, curved U- or C-shaped nucleus of fairly even width; pale pink granular cytoplasm", lookalikes: ["neutrophil", "monocyte", "eosinophil"] },
  eosinophil: { name: "Eosinophil", group: "blood", tier: 1, tell: "Usually bilobed nucleus; cytoplasm packed with large orange-red granules", lookalikes: ["neutrophil", "basophil", "mast"] },
  basophil: { name: "Basophil", group: "blood", tier: 2, tell: "Coarse dark purple-blue granules that cover and obscure the nucleus", lookalikes: ["eosinophil", "mast", "lymphocyte"] },
  lymphocyte: { name: "Lymphocyte", group: "blood", tier: 1, tell: "Small cell: round, dense nucleus filling most of it, with a thin rim of blue cytoplasm", lookalikes: ["plasma", "monocyte", "basophil"] },
  monocyte: { name: "Monocyte", group: "blood", tier: 2, tell: "Largest white cell: folded kidney- or horseshoe-shaped nucleus, grey-blue cytoplasm, often vacuoles", lookalikes: ["lymphocyte", "band", "neutrophil"] },
  platelet: { name: "Platelets", group: "blood", tier: 2, tell: "Small anucleate purple fragments among the red cells, far smaller than them", lookalikes: ["erythrocyte", "plasmodium", "basophil"] },
  plasma: { name: "Plasma cell", group: "blood", tier: 3, tell: "Eccentric nucleus with clumped clock-face chromatin, deep blue cytoplasm, pale zone beside the nucleus", lookalikes: ["lymphocyte", "monocyte", "megakaryocyte"] },
  sickle: { name: "Sickle cells", group: "blood", tier: 2, tell: "Crescent-shaped red cells: hemoglobin S polymerizes and distorts them (sickle cell disease)", lookalikes: ["erythrocyte", "plasmodium", "platelet"] },
  plasmodium: { name: "Malaria parasite in red cells", group: "blood", tier: 3, tell: "Tiny blue rings with a dark chromatin dot inside red cells: Plasmodium ring forms", lookalikes: ["platelet", "sickle", "erythrocyte"] },
  mast: { name: "Mast cell", group: "blood", tier: 3, tell: "Cytoplasm crammed with dark purple granules that hide a round nucleus; a tissue and marrow cell, not normally in blood", lookalikes: ["basophil", "megakaryocyte", "plasma"] },
  megakaryocyte: { name: "Megakaryocyte", group: "blood", tier: 3, tell: "Huge bone-marrow cell with one large multilobed nucleus; it buds off platelets", lookalikes: ["plasma", "mast", "monocyte"] },
  // ---- tissues ----
  skeletal: { name: "Skeletal muscle", group: "tissue", tier: 1, tell: "Long unbranched fibers with cross-striations and many nuclei at the edge of each fiber", lookalikes: ["cardiac", "smooth", "pseudostratified"] },
  cardiac: { name: "Cardiac muscle", group: "tissue", tier: 2, tell: "Branching striated fibers joined end to end by dark intercalated discs; nuclei central", lookalikes: ["skeletal", "smooth", "purkinje"] },
  smooth: { name: "Smooth muscle", group: "tissue", tier: 2, tell: "Spindle-shaped cells without striations, each with one central cigar-shaped nucleus", lookalikes: ["skeletal", "cardiac", "squamous"] },
  hepatocyte: { name: "Hepatocytes (liver)", group: "tissue", tier: 1, tell: "Polygonal pink cells in plates between sinusoids; round central nuclei, some cells binucleate", lookalikes: ["squamous", "chondrocyte", "glomerulus"] },
  adipocyte: { name: "Adipocytes (fat)", group: "tissue", tier: 1, tell: "Large empty-looking cells (the fat dissolves during processing) with a thin rim and a flattened nucleus at the edge", lookalikes: ["chondrocyte", "goblet", "glomerulus"] },
  goblet: { name: "Goblet cells in columnar epithelium", group: "tissue", tier: 2, tell: "Pale mucin-filled cups among tall columnar cells, with their nuclei squeezed toward the base", lookalikes: ["pseudostratified", "squamous", "adipocyte"] },
  pseudostratified: { name: "Pseudostratified ciliated epithelium", group: "tissue", tier: 3, tell: "Tall cells all resting on the basement membrane but with nuclei at different heights, cilia on top (airway)", lookalikes: ["goblet", "squamous", "smooth"] },
  squamous: { name: "Stratified squamous epithelium", group: "tissue", tier: 2, tell: "Many cell layers: plump basal cells that flatten toward the surface", lookalikes: ["pseudostratified", "goblet", "hepatocyte"] },
  chondrocyte: { name: "Chondrocytes (hyaline cartilage)", group: "tissue", tier: 2, tell: "Cells sitting in lacunae, often in small groups, within a smooth glassy matrix", lookalikes: ["osteocyte", "adipocyte", "hepatocyte"] },
  osteocyte: { name: "Osteocytes (compact bone)", group: "tissue", tier: 3, tell: "Dark spidery lacunae linked by fine canaliculi in rings of lamellae around a central (Haversian) canal", lookalikes: ["chondrocyte", "purkinje", "smooth"] },
  neuron: { name: "Motor neuron", group: "tissue", tier: 1, tell: "Large cell body with several thick branching processes and a big nucleus; small glial nuclei all around", lookalikes: ["purkinje", "megakaryocyte", "osteocyte"] },
  purkinje: { name: "Purkinje cells (cerebellum)", group: "tissue", tier: 3, tell: "A single row of large flask-shaped cell bodies at the edge of the granular layer, dendrites fanning outward", lookalikes: ["neuron", "chondrocyte", "osteocyte"] },
  glomerulus: { name: "Glomerulus (kidney)", group: "tissue", tier: 2, tell: "A ball of capillary loops inside a clear Bowman's space, surrounded by tubules", lookalikes: ["hepatocyte", "adipocyte", "purkinje"] },
};

// Real micrographs from Wikimedia Commons (public domain / CC0, CC BY, CC BY-SA). Each keeps its own licence; see credit and source.
window.SPOTTER_SLIDES = [
  {"file": "img/00-neutrophil.jpg", "type": "neutrophil", "stain": "Wright", "credit": "Echinaceapallida · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Blood-neutrophil1.jpg", "hx": 0.47, "hy": 0.42, "hr": 0.09},
  {"file": "img/01-neutrophil.jpg", "type": "neutrophil", "stain": "May-Grünwald-Giemsa", "credit": "Hanna Sörensson · CC BY-SA 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Segmented_neutrophil_(16508611940).jpg", "hx": 0.53, "hy": 0.45, "hr": 0.08},
  {"file": "img/02-neutrophil.jpg", "type": "neutrophil", "stain": "Wright", "credit": "Ajay Kumar Chaurasiya · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:WBC_(neutrophil)_at_centre,_numerous_erythrocytes_and_platelets_(dot_like_bodies)_in_Wright%27s_stained_peripheral_blood_smear_(PBS)_microscopy.jpg", "hx": 0.45, "hy": 0.42, "hr": 0.105},
  {"file": "img/03-band.jpg", "type": "band", "stain": "May-Grünwald-Giemsa", "credit": "Hanna Sörensson · CC BY-SA 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Band_neutrophil_(16694694661).jpg", "hx": 0.37, "hy": 0.55, "hr": 0.12},
  {"file": "img/04-band.jpg", "type": "band", "stain": "Wright", "credit": "Ajay Kumar Chaurasiya · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Band_form_neutrophil_in_Wright_stained_PBS_microscopy.jpg", "hx": 0.49, "hy": 0.46, "hr": 0.098},
  {"file": "img/05-eosinophil.jpg", "type": "eosinophil", "stain": "Romanowsky", "credit": "Bobjgalindo · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Eosinophil_blood_smear.JPG", "hx": 0.43, "hy": 0.55, "hr": 0.164},
  {"file": "img/06-eosinophil.jpg", "type": "eosinophil", "stain": "Romanowsky", "credit": "Ed Uthman · CC BY 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Eosinophils_in_Peripheral_Blood_Smear_(4746281402).jpg", "hx": 0.2, "hy": 0.42, "hr": 0.062},
  {"file": "img/07-eosinophil.jpg", "type": "eosinophil", "stain": "Wright", "credit": "Echinaceapallida · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Blood-eosinophil2.jpg", "hx": 0.6, "hy": 0.44, "hr": 0.053},
  {"file": "img/08-basophil.jpg", "type": "basophil", "stain": "May-Grünwald-Giemsa", "credit": "Hanna Sörensson · CC BY-SA 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Basophil_granulocyte_(16670067236).jpg", "hx": 0.44, "hy": 0.48, "hr": 0.15},
  {"file": "img/09-basophil.jpg", "type": "basophil", "stain": "Wright", "credit": "Echinaceapallida · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Blood-basophil2.jpg", "hx": 0.43, "hy": 0.42, "hr": 0.045},
  {"file": "img/10-basophil.jpg", "type": "basophil", "stain": "Romanowsky", "credit": "Makysm · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:%D0%91%D0%B0%D0%B7%D0%BE%D1%84%D1%96%D0%BB%D0%B8.jpg", "hx": 0.36, "hy": 0.5, "hr": 0.083},
  {"file": "img/12-lymphocyte.jpg", "type": "lymphocyte", "stain": "Wright", "credit": "Echinaceapallida · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Blood-lymphocytes2.jpg", "hx": 0.71, "hy": 0.14, "hr": 0.07},
  {"file": "img/62-monocyte.jpg", "type": "monocyte", "stain": "May-Grünwald-Giemsa", "credit": "Hanna Sörensson · CC BY-SA 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Neutrophil_%2B_monocyte_(16076054013).jpg", "hx": 0.27, "hy": 0.84, "hr": 0.14},
  {"file": "img/63-monocyte.jpg", "type": "monocyte", "stain": "May-Grünwald-Giemsa", "credit": "Hanna Sörensson · CC BY-SA 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Neutrophils_%2B_monocyte_(16694967012).jpg", "hx": 0.26, "hy": 0.53, "hr": 0.1},
  {"file": "img/16-plasma.jpg", "type": "plasma", "stain": "Wright–Giemsa", "credit": "SpicyMilkBoy · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Multiple_myeloma_peripheral_blood_morphology_-_rouleaux,_background_staining_and_plasma_cell.jpg", "hx": 0.45, "hy": 0.45, "hr": 0.066},
  {"file": "img/17-platelet.jpg", "type": "platelet", "stain": "Wright", "credit": "Echinaceapallida · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Blood-rbcs_and_thrombocytes2.jpg", "hx": 0.505, "hy": 0.64, "hr": 0.045},
  {"file": "img/19-rbc.jpg", "type": "erythrocyte", "stain": "Wright", "credit": "Echinaceapallida · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Blood-rbcs.jpg"},
  {"file": "img/57-sickle.jpg", "type": "sickle", "stain": "Romanowsky", "credit": "Ed Uthman · CC BY 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Sickle_Cell_Anemia_(5610746554).jpg"},
  {"file": "img/59-sickle.jpg", "type": "sickle", "stain": "Romanowsky", "credit": "SpicyMilkBoy · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Sickle_cell_anemia_smear.jpg"},
  {"file": "img/60-plasmodium.jpg", "type": "plasmodium", "stain": "Giemsa", "credit": "Jenkayaks · CC BY-SA 3.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:P._falciparum_thin_smear_with_ring_forms.jpg", "hx": 0.71, "hy": 0.78, "hr": 0.06},
  {"file": "img/61-plasmodium.jpg", "type": "plasmodium", "stain": "Romanowsky", "credit": "Ed Uthman · CC BY 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Plasmodium_falciparum,_peripheral_blood_(37093691502).jpg", "hx": 0.575, "hy": 0.7, "hr": 0.05},
  {"file": "img/51-mast.jpg", "type": "mast", "stain": "Romanowsky (marrow)", "credit": "Makysm · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Mastocyte.jpg", "hx": 0.49, "hy": 0.52, "hr": 0.083},
  {"file": "img/52-mast.jpg", "type": "mast", "stain": "Wright (marrow)", "credit": "Vortioxetine · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Mast_cells_in_bone_marrow.jpg", "hx": 0.26, "hy": 0.66, "hr": 0.107},
  {"file": "img/54-megakaryocyte.jpg", "type": "megakaryocyte", "stain": "Romanowsky (marrow)", "credit": "Animalculist · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Megakaryocyte_in_bone_marrow.jpg", "hx": 0.51, "hy": 0.55, "hr": 0.184},
  {"file": "img/55-megakaryocyte.jpg", "type": "megakaryocyte", "stain": "Wright (marrow)", "credit": "Simon Caulton · CC BY-SA 3.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Megakaryocyte.jpg", "hx": 0.24, "hy": 0.48, "hr": 0.14},
  {"file": "img/21-skeletal.jpg", "type": "skeletal", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Skeletal_Muscle_Fibers_(28089114338).jpg"},
  {"file": "img/22-skeletal.jpg", "type": "skeletal", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Cross_Section_Whole_Skeletal_Muscle_(41241955204).jpg"},
  {"file": "img/23-cardiac.jpg", "type": "cardiac", "stain": "iron hematoxylin", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Intercalated_Discs_in_Cardiac_Muscle_(41931906821).jpg"},
  {"file": "img/24-cardiac.jpg", "type": "cardiac", "stain": "iron hematoxylin", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Intercalated_Discs_in_Cardiac_Muscle_(41931906281).jpg"},
  {"file": "img/25-smooth.jpg", "type": "smooth", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Smooth_(40087100490).jpg"},
  {"file": "img/26-smooth.jpg", "type": "smooth", "stain": "whole mount", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Teased_Smooth_(28024315138).jpg"},
  {"file": "img/27-hepatocyte.jpg", "type": "hepatocyte", "stain": "H&E", "credit": "Mikael Häggström, M.D. · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Histology_of_liver_tissue_from_a_gallbladder_resection.jpg", "hx": 0.3, "hy": 0.72, "hr": 0.187},
  {"file": "img/28-hepatocyte.jpg", "type": "hepatocyte", "stain": "H&E", "credit": "Aigaby · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Hepatocitos.jpg"},
  {"file": "img/30-adipocyte.jpg", "type": "adipocyte", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Connective_Tissue_Adipose_(41066512834).jpg"},
  {"file": "img/31-adipocyte.jpg", "type": "adipocyte", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Connective_Tissues_Adipose_(26915768737).jpg"},
  {"file": "img/32-goblet.jpg", "type": "goblet", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Epithelial_Tissues_Mucous_Glands_in_Simple_Columnar_Epithelium_(27854454278).jpg"},
  {"file": "img/34-squamous.jpg", "type": "squamous", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Epithelial_Tissues_Stratified_Squamous_Epithelium_(40230842160).jpg"},
  {"file": "img/35-squamous.jpg", "type": "squamous", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Epithelial_Tissues_Stratified_Squamous_Epithelium_(41994232802).jpg"},
  {"file": "img/36-chondrocyte.jpg", "type": "chondrocyte", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Connective_Tissue_Hyaline_Cartilage_(26989336477).jpg"},
  {"file": "img/38-osteocyte.jpg", "type": "osteocyte", "stain": "ground section, unstained", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Connective_Tissue_Compact_Bone_(39978305360).jpg"},
  {"file": "img/39-osteocyte.jpg", "type": "osteocyte", "stain": "ground section, unstained", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Connective_Tissue_Compact_Bone_(41068142774).jpg"},
  {"file": "img/40-neuron.jpg", "type": "neuron", "stain": "spinal cord smear", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Nervous_Tissue_Spinal_Cord_Motor_Neuron_(41850850452).jpg"},
  {"file": "img/41-neuron.jpg", "type": "neuron", "stain": "spinal cord smear", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Nervous_Tissue_Spinal_Cord_Motor_Neuron_(41850850692).jpg"},
  {"file": "img/43-purkinje.jpg", "type": "purkinje", "stain": "silver stain", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Cerebellum_Cross_Section_Purkinje_Cells_(27187967707).jpg"},
  {"file": "img/44-glomerulus.jpg", "type": "glomerulus", "stain": "PAS", "credit": "Ed Uthman · CC BY-SA 2.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Renal_corpuscle.jpg"},
  {"file": "img/45-glomerulus.jpg", "type": "glomerulus", "stain": "H&E", "credit": "Microlifeart · CC BY-SA 4.0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Lovely_heart.jpg"},
  {"file": "img/47-pseudostratified.jpg", "type": "pseudostratified", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Epithelial_Tissues_Pseudostratified_Columnar_Epithelium_(26915091897).jpg", "hx": 0.6, "hy": 0.62, "hr": 0.101},
  {"file": "img/48-pseudostratified.jpg", "type": "pseudostratified", "stain": "H&E", "credit": "Berkshire Community College Bioscience Image Library · CC0 · Wikimedia Commons", "source": "https://commons.wikimedia.org/wiki/File:Epithelial_Tissues_Pseudostratified_Columnar_Epithelium_(41783111911).jpg", "hx": 0.42, "hy": 0.5, "hr": 0.09},
];
