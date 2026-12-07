/* The Grant Ladder: a prime-time biology quiz show. Climb fifteen questions to a million-dollar research grant. */
(function () {
  "use strict";
  const BA = window.BioArcade, U = BA.U;

  /* ---------------- question bank ----------------
   * Each entry: [question, correct answer, wrong, wrong, wrong, one-sentence explanation].
   * The correct answer is always written first here; option order is shuffled at runtime. */
  const EASY = [
    ["Which structure is considered the basic unit of life?", "The cell", "The atom", "The organ", "The molecule", "Cell theory holds that all living things are made of cells, the smallest units that show all the properties of life."],
    ["Which organelle makes most of a eukaryotic cell's ATP through aerobic respiration?", "Mitochondrion", "Ribosome", "Golgi apparatus", "Lysosome", "Mitochondria run the citric acid cycle and oxidative phosphorylation, which produce most of the cell's ATP."],
    ["In plant cells, which organelle carries out photosynthesis?", "Chloroplast", "Mitochondrion", "Central vacuole", "Nucleus", "Chloroplasts contain chlorophyll and capture light energy to make sugars."],
    ["Which molecule stores the hereditary information of cells?", "DNA", "ATP", "Glucose", "Cholesterol", "Cells store their genetic instructions in DNA, which is copied and passed on when cells divide."],
    ["In DNA, adenine pairs with which base?", "Thymine", "Guanine", "Cytosine", "Uracil", "In DNA, A pairs with T and G pairs with C."],
    ["Which base is found in RNA but not in DNA?", "Uracil", "Thymine", "Adenine", "Guanine", "RNA uses uracil where DNA uses thymine."],
    ["How many pairs of chromosomes are found in a typical human body cell?", "23", "21", "24", "46", "Human body cells have 46 chromosomes arranged in 23 pairs."],
    ["Which gas do plants take in from the air for photosynthesis?", "Carbon dioxide", "Oxygen", "Nitrogen", "Methane", "Plants fix carbon dioxide from the air into sugars during photosynthesis."],
    ["Which gas is released as a by-product of photosynthesis?", "Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen", "The oxygen released in photosynthesis comes from splitting water molecules."],
    ["Which pigment gives most plants their green color?", "Chlorophyll", "Hemoglobin", "Melanin", "Carotene", "Chlorophyll absorbs mostly red and blue light and reflects green light."],
    ["Which blood cells carry oxygen around the body?", "Red blood cells", "White blood cells", "Platelets", "Mast cells", "Red blood cells are packed with hemoglobin, which binds oxygen in the lungs."],
    ["Which protein in red blood cells binds oxygen?", "Hemoglobin", "Insulin", "Keratin", "Collagen", "Hemoglobin picks up oxygen in the lungs and releases it in the tissues."],
    ["Which organ pumps blood through the body?", "Heart", "Liver", "Lungs", "Kidney", "The heart is a muscular pump that drives blood through the blood vessels."],
    ["Which organ filters the blood to make urine?", "Kidney", "Liver", "Spleen", "Pancreas", "The kidneys filter waste and excess water from the blood and excrete them as urine."],
    ["Which is the largest organ of the human body?", "Skin", "Liver", "Brain", "Heart", "The skin covers the whole body and is its largest and heaviest organ."],
    ["Who proposed evolution by natural selection in On the Origin of Species?", "Charles Darwin", "Gregor Mendel", "Louis Pasteur", "Isaac Newton", "Darwin argued that species descend with modification, shaped by natural selection."],
    ["Whose experiments with pea plants laid the foundations of genetics?", "Gregor Mendel", "Charles Darwin", "Louis Pasteur", "James Watson", "Mendel's crosses showed that traits are inherited as discrete units, now called genes."],
    ["Who discovered penicillin after noticing a mold killing bacteria on a culture plate?", "Alexander Fleming", "Louis Pasteur", "Edward Jenner", "Robert Koch", "Fleming saw that a Penicillium mold stopped bacteria from growing around it."],
    ["Who pioneered vaccination by using cowpox to protect against smallpox?", "Edward Jenner", "Louis Pasteur", "Alexander Fleming", "Joseph Lister", "Jenner showed that inoculation with cowpox protected people against smallpox."],
    ["A mushroom belongs to which kingdom?", "Fungi", "Plants", "Animals", "Bacteria", "Mushrooms are the spore-producing bodies of fungi, which absorb nutrients rather than photosynthesize."],
    ["In a eukaryotic cell, where is most of the DNA kept?", "Nucleus", "Ribosomes", "Cell membrane", "Golgi apparatus", "Eukaryotic chromosomes are housed in the membrane-bound nucleus."],
    ["Which structure surrounds every cell and controls what enters and leaves?", "Cell membrane", "Cell wall", "Nucleus", "Chloroplast", "All cells have a plasma membrane; only some, such as plant, fungal and most bacterial cells, also have a wall."],
    ["Plant cell walls are made mostly of which carbohydrate?", "Cellulose", "Glycogen", "Starch", "Lactose", "Cellulose fibers give plant cell walls their strength."],
    ["Which type of cell division produces two genetically identical body cells?", "Mitosis", "Meiosis", "Fertilization", "Pollination", "Mitosis divides one nucleus into two with identical sets of chromosomes."],
    ["Which type of cell division produces sperm and egg cells?", "Meiosis", "Mitosis", "Binary fission", "Budding", "Meiosis halves the chromosome number to make haploid gametes."],
    ["An animal that eats only plants is called what?", "Herbivore", "Carnivore", "Omnivore", "Decomposer", "Herbivores, such as cows and rabbits, feed on plants."],
    ["Organisms that make their own food, usually from sunlight, are called what?", "Producers", "Consumers", "Decomposers", "Parasites", "Producers such as plants and algae form the base of most food chains."],
    ["Which organisms break down dead plants and animals and recycle their nutrients?", "Decomposers", "Producers", "Predators", "Pollinators", "Decomposers such as fungi and bacteria return nutrients from dead matter to the soil."],
    ["Which part of a plant absorbs most of its water from the soil?", "Roots", "Leaves", "Flowers", "Fruits", "Roots, especially their fine root hairs, take up water and minerals from the soil."],
    ["What are the tiny pores on a leaf surface that let gases in and out?", "Stomata", "Root hairs", "Xylem vessels", "Sepals", "Stomata open and close to control gas exchange and water loss."],
    ["What is the main job of white blood cells?", "Fighting infection", "Carrying oxygen", "Clotting blood", "Digesting food", "White blood cells are the cells of the immune system."],
    ["Which blood component mainly helps blood to clot?", "Platelets", "Red blood cells", "White blood cells", "Antibodies", "Platelets clump together at a wound and help form a clot."],
    ["Which organ makes the hormone insulin?", "Pancreas", "Liver", "Stomach", "Thyroid", "Beta cells in the pancreas release insulin."],
    ["Insulin lowers the level of what in the blood?", "Glucose", "Calcium", "Oxygen", "Sodium", "Insulin helps cells take up glucose, lowering blood sugar."],
    ["Where in the lungs does oxygen pass into the blood?", "Alveoli", "Trachea", "Bronchi", "Larynx", "Alveoli are tiny air sacs wrapped in capillaries, where gas exchange happens."],
    ["Which blood vessels carry blood away from the heart?", "Arteries", "Veins", "Capillaries", "Lymph vessels", "Arteries carry blood away from the heart; veins bring it back."],
    ["What are the smallest blood vessels, where exchange with the tissues takes place?", "Capillaries", "Arteries", "Veins", "Aorta", "Capillary walls are one cell thick, letting gases and nutrients pass to the tissues."],
    ["Most enzymes are which kind of molecule?", "Proteins", "Lipids", "Carbohydrates", "Minerals", "Most enzymes are proteins that speed up chemical reactions."],
    ["Proteins are chains of which building blocks?", "Amino acids", "Nucleotides", "Fatty acids", "Simple sugars", "Cells link amino acids together to build proteins."],
    ["DNA is a chain of which building blocks?", "Nucleotides", "Amino acids", "Fatty acids", "Simple sugars", "Each DNA nucleotide has a sugar, a phosphate and a base."],
    ["What shape is the DNA molecule usually described as?", "Double helix", "Single straight chain", "Triple helix", "Flat sheet", "Two DNA strands wind around each other to form a double helix."],
    ["What is a change in an organism's DNA sequence called?", "Mutation", "Translation", "Replication", "Adaptation", "Mutations change the DNA sequence and are the raw material of genetic variation."],
    ["Which of these organisms has prokaryotic cells?", "Bacteria", "Fungi", "Plants", "Animals", "Prokaryotes, such as bacteria, lack a membrane-bound nucleus."],
    ["Where can viruses make copies of themselves?", "Only inside living host cells", "In open water", "On dry surfaces", "In the air", "Viruses lack their own metabolism and must use a host cell's machinery to replicate."],
    ["Antibiotics are used to treat infections caused by what?", "Bacteria", "Viruses", "Pollen allergies", "Vitamin deficiencies", "Antibiotics target features of bacteria and do not work against viruses."],
    ["What is the change from caterpillar to butterfly called?", "Metamorphosis", "Mitosis", "Hibernation", "Migration", "In metamorphosis, a larva reorganizes its body into the adult form."],
    ["Frogs belong to which group of animals?", "Amphibians", "Reptiles", "Mammals", "Fish", "Amphibians usually start life in water and later live partly on land."],
    ["Whales are which kind of animal?", "Mammals", "Fish", "Amphibians", "Reptiles", "Whales breathe air, are warm-blooded and nurse their young with milk."],
    ["Which vitamin does human skin make when exposed to sunlight?", "Vitamin D", "Vitamin C", "Vitamin A", "Vitamin K", "Ultraviolet light drives the first step of vitamin D synthesis in the skin."],
    ["What are nerve cells called?", "Neurons", "Nephrons", "Osteocytes", "Erythrocytes", "Neurons carry electrical signals through the nervous system."],
    ["What is the variety of living things in an area called?", "Biodiversity", "Biomass", "Population", "Climate", "Biodiversity covers the variety of genes, species and ecosystems."],
    ["Where are most nutrients from digested food absorbed?", "Small intestine", "Large intestine", "Stomach", "Esophagus", "The small intestine's huge inner surface absorbs most nutrients."],
    ["What is the transfer of pollen to a flower's stigma called?", "Pollination", "Germination", "Transpiration", "Photosynthesis", "Insects, wind and other carriers move pollen onto the stigma."],
    ["What is the loss of water vapor from a plant's leaves called?", "Transpiration", "Respiration", "Germination", "Condensation", "Transpiration helps pull water up from the roots through the plant."],
    ["Which molecule is the cell's main short-term energy currency?", "ATP", "DNA", "Glycogen", "Cholesterol", "Cells spend the energy stored in ATP to power their work."],
    ["Yeast makes bread dough rise by releasing which gas?", "Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen", "Yeast ferments sugars, producing carbon dioxide bubbles and ethanol."],
    ["Yeast is which kind of organism?", "Fungus", "Bacterium", "Plant", "Virus", "Yeasts are single-celled fungi."],
    ["Bees make honey mainly from which flower product?", "Nectar", "Pollen", "Petals", "Seeds", "Bees collect sugary nectar and concentrate it into honey."],
    ["Which layer at the back of the eye contains the light-sensing cells?", "Retina", "Cornea", "Iris", "Lens", "Rods and cones in the retina turn light into nerve signals."],
    ["Animals without a backbone are called what?", "Invertebrates", "Vertebrates", "Amphibians", "Primates", "Invertebrates, such as insects and worms, make up most animal species."],
    ["The hard outer covering of an insect is called its what?", "Exoskeleton", "Endoskeleton", "Shell membrane", "Cell wall", "An insect's exoskeleton supports and protects its body."],
    ["Which part of a flower makes pollen?", "Anther", "Ovary", "Sepal", "Stigma", "The anther sits at the tip of the stamen and produces pollen."],
    ["What is a fertilized egg cell called?", "Zygote", "Gamete", "Spore", "Neuron", "Fusion of sperm and egg forms a single-celled zygote."],
  ];

  const MEDIUM = [
    ["Which plant tissue carries water up from the roots?", "Xylem", "Phloem", "Epidermis", "Cork", "Xylem vessels conduct water and dissolved minerals upward."],
    ["Which plant tissue carries sugars from the leaves to other parts of the plant?", "Phloem", "Xylem", "Cuticle", "Root cap", "Phloem moves sugars from where they are made to where they are used or stored."],
    ["Who coined the word \"cell\" after looking at cork under a microscope?", "Robert Hooke", "Antonie van Leeuwenhoek", "Charles Darwin", "Gregor Mendel", "Hooke named the tiny compartments he saw in cork \"cells\"."],
    ["Who first described bacteria, using single-lens microscopes he built himself?", "Antonie van Leeuwenhoek", "Robert Hooke", "Louis Pasteur", "Robert Koch", "Leeuwenhoek's \"animalcules\" were the first recorded observations of bacteria and other microbes."],
    ["How does an enzyme speed up a reaction?", "It lowers the activation energy", "It raises the temperature", "It shifts the equilibrium", "It is burned as fuel", "Enzymes stabilize the transition state, lowering the energy barrier without being used up."],
    ["Which cell structures build proteins?", "Ribosomes", "Lysosomes", "Centrioles", "Vacuoles", "Ribosomes read mRNA and link amino acids into proteins."],
    ["In which phase of mitosis are sister chromatids pulled to opposite poles?", "Anaphase", "Prophase", "Metaphase", "Telophase", "In anaphase the sister chromatids separate and spindle fibers pull them apart."],
    ["What is the copying of a gene's DNA into RNA called?", "Transcription", "Translation", "Replication", "Mutation", "RNA polymerase transcribes DNA into a complementary RNA."],
    ["What is the building of a protein from an mRNA called?", "Translation", "Transcription", "Replication", "Splicing", "Ribosomes translate the codons of mRNA into a chain of amino acids."],
    ["How many nucleotides make up one codon?", "Three", "Two", "Four", "Six", "The genetic code is read in triplets called codons."],
    ["Which codon is the standard start codon?", "AUG", "UAA", "UGA", "UAG", "AUG codes for methionine and marks where translation usually begins; the other three are stop codons."],
    ["Where in the cell does glycolysis happen?", "Cytoplasm", "Mitochondrial matrix", "Nucleus", "Golgi apparatus", "Glycolysis splits glucose in the cytosol and does not need oxygen."],
    ["Glycolysis breaks one glucose into two molecules of what?", "Pyruvate", "Citrate", "Lactose", "Glycerol", "Each glucose yields two three-carbon pyruvate molecules."],
    ["What is the final electron acceptor in aerobic respiration?", "Oxygen", "Carbon dioxide", "Glucose", "Water", "Oxygen accepts electrons at the end of the electron transport chain and becomes water."],
    ["Where do the light-dependent reactions of photosynthesis take place?", "Thylakoid membranes", "Stroma", "Mitochondrial matrix", "Cell wall", "Thylakoid membranes hold the photosystems and electron carriers that capture light energy."],
    ["In a cross between two heterozygotes (Aa x Aa), what fraction of offspring is expected to show the recessive trait?", "1/4", "1/2", "3/4", "None", "Only the aa offspring show the recessive trait, one quarter of the expected total."],
    ["What is an organism with two different alleles of a gene called?", "Heterozygous", "Homozygous", "Haploid", "Polyploid", "Heterozygous means carrying two different versions of a gene."],
    ["What are an organism's observable traits called?", "Phenotype", "Genotype", "Karyotype", "Genome", "The phenotype is what you can see or measure; the genotype is the underlying genetic makeup."],
    ["Which sex chromosomes does a typical human male have?", "XY", "XX", "YY", "XO", "Most males carry one X and one Y chromosome."],
    ["Down syndrome is most often caused by an extra copy of which chromosome?", "Chromosome 21", "Chromosome 1", "The Y chromosome", "Chromosome 7", "Most cases are trisomy 21: three copies of chromosome 21."],
    ["What holds the two strands of the DNA double helix together?", "Hydrogen bonds between bases", "Peptide bonds", "Disulfide bonds", "Ionic bonds between sugars", "Paired bases are joined by hydrogen bonds, which let the strands separate for copying."],
    ["What bonds link amino acids together in a protein chain?", "Peptide bonds", "Hydrogen bonds", "Phosphodiester bonds", "Glycosidic bonds", "A peptide bond joins the carboxyl group of one amino acid to the amino group of the next."],
    ["Which enzyme separates the two DNA strands at a replication fork?", "Helicase", "Ligase", "Primase", "Lipase", "Helicase unzips the double helix by breaking the hydrogen bonds between bases."],
    ["Which term describes DNA replication, in which each new double helix keeps one old strand?", "Semiconservative", "Conservative", "Dispersive", "Random", "Each daughter molecule has one parental strand and one newly made strand."],
    ["Which blood type is called the universal donor for red blood cells?", "O negative", "AB positive", "A positive", "B negative", "O negative red cells lack A, B and RhD antigens, so few recipients react to them."],
    ["Which cells produce antibodies?", "B cells (plasma cells)", "Helper T cells", "Neutrophils", "Red blood cells", "Activated B cells become plasma cells that secrete antibodies."],
    ["HIV mainly infects and destroys which immune cells?", "Helper T cells", "B cells", "Red blood cells", "Neutrophils", "HIV enters cells through the CD4 receptor carried by helper T cells."],
    ["Which part of a neuron mainly receives signals from other neurons?", "Dendrites", "Axon terminals", "Myelin sheath", "Nucleolus", "Branching dendrites collect most incoming signals."],
    ["What is the fatty insulating layer around many axons called?", "Myelin sheath", "Synaptic cleft", "Dendrite", "Cell wall", "Myelin speeds up signals by letting them jump between gaps along the axon."],
    ["What is the junction where one neuron passes a signal to another cell called?", "Synapse", "Axon hillock", "Ganglion", "Nephron", "At a chemical synapse, neurotransmitters cross a narrow gap to the next cell."],
    ["Which part of the brain coordinates balance and fine movement?", "Cerebellum", "Medulla oblongata", "Hypothalamus", "Occipital lobe", "The cerebellum fine-tunes movement and posture."],
    ["Which part of the brainstem controls breathing and heart rate?", "Medulla oblongata", "Cerebellum", "Occipital lobe", "Hippocampus", "The medulla holds centers that regulate breathing, heart rate and blood pressure."],
    ["Which hormone drives the fight-or-flight response?", "Adrenaline (epinephrine)", "Insulin", "Melatonin", "Thyroxine", "The adrenal glands release adrenaline, raising heart rate and blood glucose."],
    ["Which gland is often called the master gland?", "Pituitary", "Thyroid", "Adrenal", "Pineal", "The pituitary releases hormones that control many other endocrine glands."],
    ["What is the kidney's basic filtering unit called?", "Nephron", "Neuron", "Alveolus", "Villus", "Each kidney contains many nephrons that filter blood and form urine."],
    ["Which organ produces bile?", "Liver", "Gallbladder", "Pancreas", "Stomach", "The liver makes bile; the gallbladder only stores and releases it."],
    ["Which enzyme in saliva starts the digestion of starch?", "Amylase", "Pepsin", "Lipase", "Trypsin", "Salivary amylase breaks starch into smaller sugars."],
    ["Which stomach enzyme begins the digestion of proteins?", "Pepsin", "Amylase", "Lipase", "Lactase", "Pepsin works in the acidic stomach to cut proteins into peptides."],
    ["What are the finger-like projections that line the small intestine called?", "Villi", "Alveoli", "Cilia", "Nephrons", "Villi greatly increase the surface area for absorbing nutrients."],
    ["Which type of muscle is under voluntary control?", "Skeletal muscle", "Cardiac muscle", "Smooth muscle", "All three equally", "Skeletal muscle moves the skeleton and is controlled consciously."],
    ["A bat's wing and a human arm share one bone pattern from a common ancestor. What are they?", "Homologous structures", "Analogous structures", "Vestigial structures", "Convergent structures", "Homologous structures share ancestry even when their functions differ."],
    ["The wings of birds and insects do the same job but evolved separately. What are they?", "Analogous structures", "Homologous structures", "Vestigial structures", "Ancestral structures", "Analogous structures arise independently through convergent evolution."],
    ["What is a random change in allele frequencies, strongest in small populations, called?", "Genetic drift", "Natural selection", "Gene flow", "Mutation", "Drift is change by chance alone, and its effects are largest in small populations."],
    ["Darwin studied the finches and tortoises of which islands?", "Galápagos Islands", "Hawaiian Islands", "Madagascar", "Canary Islands", "Variation among Galápagos species helped shape Darwin's thinking on evolution."],
    ["What is the formation of new species called?", "Speciation", "Adaptation", "Extinction", "Succession", "Speciation happens when populations become reproductively isolated and diverge."],
    ["Who arrived at natural selection independently of Darwin?", "Alfred Russel Wallace", "Jean-Baptiste Lamarck", "Gregor Mendel", "Carl Linnaeus", "Wallace's essay prompted the joint presentation of the theory with Darwin."],
    ["Primary succession begins on which kind of surface?", "Bare rock with no soil", "An abandoned farm field", "A forest after a fire", "A mature forest", "Primary succession starts where there is no soil, such as new lava or rock left by glaciers."],
    ["What is a relationship in which both species benefit called?", "Mutualism", "Commensalism", "Parasitism", "Competition", "In mutualism, such as bees and flowers, both partners gain."],
    ["Roughly how much of the energy at one trophic level passes to the next?", "About 10%", "About 50%", "About 90%", "All of it", "Most energy is lost as heat at each step, so only about a tenth is passed on."],
    ["What is the conversion of nitrogen gas into ammonia by microbes called?", "Nitrogen fixation", "Nitrification", "Denitrification", "Decomposition", "Nitrogen-fixing microbes turn inert N2 into ammonia that other organisms can use."],
    ["What is a species' role and position in its ecosystem called?", "Its niche", "Its habitat", "Its biome", "Its population", "A niche includes what an organism eats, where it lives and how it interacts with others."],
    ["Who used swan-neck flasks to show that microbes do not arise by spontaneous generation?", "Louis Pasteur", "Robert Koch", "Robert Hooke", "Edward Jenner", "Broth in swan-neck flasks stayed sterile because dust and microbes were trapped in the bent neck."],
    ["What are spherical bacteria called?", "Cocci", "Bacilli", "Spirilla", "Vibrios", "Cocci are round, bacilli are rod-shaped and spirilla are spiral."],
    ["Which germ layer gives rise to the nervous system and the outer skin?", "Ectoderm", "Mesoderm", "Endoderm", "Trophoblast", "The ectoderm forms the epidermis and the neural tube."],
    ["Which gaseous plant hormone promotes fruit ripening?", "Ethylene", "Auxin", "Gibberellin", "Cytokinin", "Ethylene released by one ripening fruit can speed the ripening of others nearby."],
    ["What is a plant's growth toward light called?", "Phototropism", "Gravitropism", "Thigmotropism", "Photoperiodism", "Shoots bend toward light because cells on the shaded side elongate more."],
    ["How do vaccines protect against disease?", "They train the immune system and leave memory cells", "They kill pathogens directly in the blood", "They permanently replace missing antibodies", "They block every kind of infection", "Vaccines show the immune system harmless antigens so it responds faster to the real pathogen."],
    ["Which immune cells engulf and digest pathogens?", "Macrophages", "Platelets", "Plasma cells", "Red blood cells", "Macrophages are phagocytes that swallow microbes and debris."],
    ["What is the main storage carbohydrate in animals?", "Glycogen", "Starch", "Cellulose", "Chitin", "Animals store glucose as glycogen, mostly in the liver and muscles."],
    ["Which polysaccharide makes up the exoskeletons of insects and crustaceans?", "Chitin", "Cellulose", "Keratin", "Glycogen", "Chitin is a tough polysaccharide also found in fungal cell walls."],
    ["Which molecules form the basic bilayer of cell membranes?", "Phospholipids", "Triglycerides", "Nucleic acids", "Starches", "Phospholipids have water-loving heads and water-avoiding tails that self-assemble into a bilayer."],
    ["Which sugar is found in DNA?", "Deoxyribose", "Ribose", "Glucose", "Fructose", "DNA's sugar has one fewer oxygen atom than ribose, the sugar of RNA."],
    ["Which element sits at the center of a chlorophyll molecule?", "Magnesium", "Iron", "Copper", "Zinc", "A magnesium ion lies at the center of chlorophyll's ring."],
    ["Which metal in hemoglobin binds oxygen?", "Iron", "Magnesium", "Copper", "Zinc", "Each heme group in hemoglobin holds an iron atom that binds oxygen."],
    ["In what year did Watson and Crick publish the double-helix structure of DNA?", "1953", "1859", "1928", "1973", "Their model was published in 1953, drawing on X-ray data from Rosalind Franklin and Maurice Wilkins."],
    ["Whose X-ray diffraction images were key evidence for the DNA double helix?", "Rosalind Franklin", "Marie Curie", "Barbara McClintock", "Dorothy Hodgkin", "Franklin's X-ray images revealed the helical structure of DNA."],
    ["Which organism did Thomas Hunt Morgan use to show that genes lie on chromosomes?", "Fruit fly", "Garden pea", "House mouse", "Baker's yeast", "Morgan's white-eyed fruit flies linked a trait to the X chromosome."],
    ["Who popularized the two-part system of scientific names, such as Homo sapiens?", "Carl Linnaeus", "Charles Darwin", "Aristotle", "Gregor Mendel", "Linnaeus established binomial nomenclature: a genus name plus a species name."],
    ["In the name Homo sapiens, what does Homo refer to?", "The genus", "The species", "The family", "The order", "Scientific names give the genus first, then the specific epithet."],
    ["Schleiden and Schwann are famous for helping to establish which idea?", "Cell theory", "Germ theory", "Natural selection", "Chromosome theory", "They proposed that plants and animals are made of cells."],
    ["Ivan Pavlov is best known for studying what in dogs?", "Classical conditioning", "Natural selection", "Color vision", "Imprinting", "Pavlov's dogs learned to salivate at a signal that predicted food."],
    ["Which RNA carries amino acids to the ribosome?", "tRNA", "mRNA", "rRNA", "snRNA", "Each transfer RNA carries an amino acid and pairs with a codon through its anticodon."],
    ["Which organelle modifies, sorts and packages proteins for transport?", "Golgi apparatus", "Lysosome", "Peroxisome", "Nucleolus", "Proteins from the ER are processed in the Golgi and shipped out in vesicles."],
    ["What is the movement of water across a selectively permeable membrane called?", "Osmosis", "Active transport", "Endocytosis", "Exocytosis", "Water moves by osmosis toward the side with more dissolved solutes."],
    ["What is programmed cell death called?", "Apoptosis", "Necrosis", "Mitosis", "Cytokinesis", "Apoptosis is an orderly self-destruction that removes unneeded or damaged cells."],
    ["Which fermentation product builds up in human muscle during intense exercise?", "Lactate", "Ethanol", "Citrate", "Glycerol", "Short of oxygen, muscle cells turn pyruvate into lactate to keep glycolysis running."],
    ["Which level of protein structure is the amino acid sequence?", "Primary structure", "Secondary structure", "Tertiary structure", "Quaternary structure", "Primary structure is the order of amino acids, which determines how a protein folds."],
    ["Which heart chamber pumps oxygen-rich blood out to the body?", "Left ventricle", "Right ventricle", "Left atrium", "Right atrium", "The thick-walled left ventricle pumps blood into the aorta."],
    ["The loop of Henle is part of which organ?", "Kidney", "Liver", "Heart", "Small intestine", "The loop of Henle in each nephron helps concentrate the urine."],
    ["Showy traits such as a peacock's tail most likely evolved through what?", "Sexual selection", "Genetic drift", "Artificial selection", "Gene flow", "Traits that help win mates can spread even if they cost some survival."],
    ["Which treeless biome has permanently frozen subsoil?", "Tundra", "Taiga", "Savanna", "Chaparral", "Arctic tundra sits on permafrost, which keeps trees from taking root."],
    ["Microbes that thrive in extremely salty places are called what?", "Halophiles", "Thermophiles", "Acidophiles", "Methanogens", "Halophiles, many of them archaea, live in salt flats and brines."],
    ["Which enzymes cut DNA at specific sequences and are used in cloning?", "Restriction enzymes", "DNA ligases", "DNA polymerases", "Helicases", "Restriction enzymes evolved in bacteria to cut up invading viral DNA."],
    ["From whom do humans normally inherit their mitochondrial DNA?", "The mother", "The father", "Both parents equally", "Neither parent", "Mitochondria are passed on in the egg cell's cytoplasm."],
    ["What is a cell that can renew itself and give rise to specialized cell types called?", "Stem cell", "Gamete", "Red blood cell", "Neuron", "Stem cells divide to make more stem cells as well as cells that specialize."],
    ["Which hormone, released by pancreatic alpha cells, raises blood glucose?", "Glucagon", "Insulin", "Melatonin", "Oxytocin", "Glucagon signals the liver to release glucose, opposing insulin."],
    ["In which organ do T cells mature?", "Thymus", "Spleen", "Liver", "Appendix", "T cells develop and are selected in the thymus, which gives them their name."],
  ];

  const HARD = [
    ["Which enzyme joins Okazaki fragments into a continuous strand?", "DNA ligase", "Helicase", "Primase", "Topoisomerase", "Ligase seals the nicks in the sugar-phosphate backbone between fragments."],
    ["To which end of a growing strand do DNA polymerases add nucleotides?", "The 3' end", "The 5' end", "Either end equally", "The middle of the strand", "Polymerases extend only the 3' end, so DNA is made in the 5' to 3' direction."],
    ["Which enzyme makes the short RNA primers used in DNA replication?", "Primase", "Helicase", "Ligase", "Telomerase", "DNA polymerase cannot start a strand from scratch, so primase lays down an RNA primer."],
    ["Which enzyme extends chromosome ends using its own RNA template?", "Telomerase", "Primase", "Ligase", "Topoisomerase", "Telomerase adds repeats to telomeres and is active in germ cells, stem cells and most cancers."],
    ["What is the removal of introns from pre-mRNA called?", "Splicing", "Capping", "Polyadenylation", "Translation", "Splicing cuts out introns and joins the exons into the mature mRNA."],
    ["Which complex removes introns from pre-mRNA?", "Spliceosome", "Proteasome", "Ribosome", "Nucleosome", "The spliceosome is built from small nuclear RNAs and proteins."],
    ["DNA wrapped around a core of histone proteins forms what?", "A nucleosome", "A ribosome", "A proteasome", "A centrosome", "Nucleosomes are the basic packing units of chromatin."],
    ["The E. coli lac operon is switched on when which sugar is present and glucose is scarce?", "Lactose", "Sucrose", "Fructose", "Maltose", "Lactose relieves repression of the genes the cell needs to use it."],
    ["Which RNA forms the catalytic core that makes peptide bonds in the ribosome?", "Ribosomal RNA (rRNA)", "Transfer RNA (tRNA)", "Messenger RNA (mRNA)", "Small nuclear RNA (snRNA)", "The ribosome is a ribozyme: its rRNA catalyzes peptide bond formation."],
    ["On which DNA strand are Okazaki fragments made?", "The lagging strand", "The leading strand", "Both strands equally", "Neither; they are made from RNA", "The lagging strand is built away from the fork, so it is made in short pieces."],
    ["Which technique copies a DNA segment millions of times using heat cycles and a heat-stable polymerase?", "PCR", "Western blot", "ELISA", "Flow cytometry", "The polymerase chain reaction roughly doubles the target DNA in each cycle."],
    ["Taq polymerase, used in PCR, comes from which organism?", "Thermus aquaticus", "Escherichia coli", "Saccharomyces cerevisiae", "Bacillus subtilis", "Thermus aquaticus lives in hot springs, so its polymerase survives repeated heating."],
    ["In gel electrophoresis, DNA moves toward which electrode?", "The positive electrode", "The negative electrode", "Neither; it stays in the well", "Whichever is closer", "DNA's phosphate backbone is negatively charged, so it migrates toward the positive pole."],
    ["Which experiment showed that DNA replication is semiconservative?", "Meselson–Stahl", "Hershey–Chase", "Griffith's transformation", "Miller–Urey", "Heavy and light nitrogen isotopes showed that each new DNA molecule keeps one parental strand."],
    ["The Hershey–Chase experiment showed that DNA is the genetic material using what?", "Bacteriophages infecting bacteria", "Pea plant crosses", "Fruit fly eye colors", "Corn kernel colors", "Labeled phage DNA, not protein, entered the bacteria and directed the making of new phages."],
    ["Griffith's transformation experiment used which bacterium?", "Streptococcus pneumoniae", "Escherichia coli", "Bacillus anthracis", "Staphylococcus aureus", "A harmless pneumococcus strain became deadly after taking up material from heat-killed virulent cells."],
    ["Under Hardy–Weinberg equilibrium, if the recessive allele frequency is q, what is the frequency of homozygous recessives?", "q²", "2pq", "p²", "q", "Genotype frequencies are p², 2pq and q², so homozygous recessives make up q²."],
    ["The citric acid cycle begins when acetyl-CoA joins with which molecule?", "Oxaloacetate", "Pyruvate", "Succinate", "Glucose", "Acetyl-CoA and oxaloacetate combine to make citrate."],
    ["What directly drives ATP synthase in mitochondria?", "Protons flowing down their gradient", "Glucose binding to the enzyme", "Sodium ions entering the cell", "Light absorbed by the enzyme", "The electron transport chain pumps protons out, and their flow back through ATP synthase powers ATP production."],
    ["What is the net ATP yield of glycolysis per glucose?", "2 ATP", "4 ATP", "36 ATP", "No ATP", "Glycolysis makes 4 ATP but uses 2 along the way, a net gain of 2."],
    ["Which photosystem splits water and releases oxygen?", "Photosystem II", "Photosystem I", "ATP synthase", "Rubisco", "The oxygen-evolving complex of photosystem II pulls electrons from water."],
    ["CAM plants such as cacti open their stomata when?", "At night", "At midday", "Only during rain", "Never", "Opening at night lets CAM plants take in CO2 while losing less water."],
    ["Which enzyme fixes CO2 in the Calvin cycle?", "Rubisco", "ATP synthase", "Amylase", "Catalase", "Rubisco attaches CO2 to a five-carbon sugar, the first step of carbon fixation."],
    ["In Michaelis–Menten kinetics, what is Km?", "The substrate concentration at half the maximum rate", "The maximum reaction rate", "The total enzyme concentration", "The rate with no substrate present", "A low Km means the enzyme reaches half its top speed at low substrate levels."],
    ["An inhibitor that competes with the substrate for the active site is called what?", "Competitive inhibitor", "Noncompetitive inhibitor", "Allosteric activator", "Coenzyme", "Adding more substrate can outcompete a competitive inhibitor."],
    ["Alpha helices and beta sheets belong to which level of protein structure?", "Secondary", "Primary", "Tertiary", "Quaternary", "Secondary structure comes from hydrogen bonds along the protein backbone."],
    ["Which amino acid forms disulfide bonds?", "Cysteine", "Methionine", "Serine", "Glycine", "The thiol groups of two cysteines can be oxidized into a disulfide bridge."],
    ["Proteins destined for secretion are usually made on ribosomes attached to what?", "Rough endoplasmic reticulum", "Smooth endoplasmic reticulum", "Golgi apparatus", "Nuclear lamina", "A signal sequence directs the ribosome to the rough ER, where the protein enters the secretory pathway."],
    ["Where in the cell are ribosomal subunits assembled?", "Nucleolus", "Golgi apparatus", "Lysosome", "Smooth endoplasmic reticulum", "rRNA is transcribed and assembled with ribosomal proteins in the nucleolus."],
    ["How does the sodium-potassium pump move ions in each cycle?", "3 Na+ out and 2 K+ in", "2 Na+ out and 3 K+ in", "3 Na+ in and 2 K+ out", "1 Na+ out and 1 K+ in", "Using one ATP, it exports three sodium ions and imports two potassium ions."],
    ["Cyclins control the cell cycle by activating which enzymes?", "Cyclin-dependent kinases", "DNA ligases", "Phospholipases", "Aminoacyl-tRNA synthetases", "Cyclin-CDK complexes phosphorylate targets that push the cell into the next phase."],
    ["Which tumor suppressor is nicknamed the guardian of the genome?", "p53", "Ras", "Myc", "HER2", "p53 halts the cell cycle or triggers apoptosis when DNA is damaged."],
    ["During which stage does crossing over occur?", "Prophase I of meiosis", "Anaphase II of meiosis", "Metaphase of mitosis", "Telophase I of meiosis", "Homologous chromosomes pair up and swap segments in prophase I."],
    ["What is the approximate resting membrane potential of a typical neuron?", "−70 mV", "+70 mV", "0 mV", "−200 mV", "The inside of a resting neuron is negative, around minus seventy millivolts."],
    ["Which ion rushes in to cause the rising phase of a neuron's action potential?", "Sodium (Na+)", "Potassium (K+)", "Chloride (Cl−)", "Magnesium (Mg2+)", "Voltage-gated sodium channels open and Na+ flows in, depolarizing the membrane."],
    ["Which neurotransmitter triggers contraction at the vertebrate neuromuscular junction?", "Acetylcholine", "Dopamine", "Serotonin", "GABA", "Acetylcholine released by the motor neuron binds receptors on the muscle fiber."],
    ["What is the main inhibitory neurotransmitter in the adult mammalian brain?", "GABA", "Glutamate", "Acetylcholine", "Dopamine", "GABA usually makes neurons less likely to fire; glutamate is the main excitatory transmitter."],
    ["Which brain structure is essential for forming new long-term declarative memories?", "Hippocampus", "Cerebellum", "Medulla oblongata", "Pituitary gland", "Damage to the hippocampus, as in the famous patient H.M., prevents new declarative memories from forming."],
    ["Parkinson's disease involves the loss of neurons that release which neurotransmitter?", "Dopamine", "Acetylcholine", "Glycine", "Histamine", "Dopamine-producing neurons of the substantia nigra die in Parkinson's disease."],
    ["MHC class I molecules present antigens to which cells?", "Cytotoxic (CD8+) T cells", "Helper (CD4+) T cells", "B cells", "Neutrophils", "MHC class I displays peptides from inside the cell to CD8+ killer T cells."],
    ["Which antibody class is most abundant in human blood?", "IgG", "IgM", "IgA", "IgE", "IgG is the main circulating antibody and can cross the placenta."],
    ["Which antibody class triggers allergic reactions by arming mast cells?", "IgE", "IgG", "IgA", "IgD", "IgE bound to mast cells makes them release histamine when an allergen cross-links it."],
    ["Which antibody class is produced first in a primary immune response?", "IgM", "IgG", "IgA", "IgE", "IgM appears early; class switching later produces IgG and other classes."],
    ["Which hormone released from the posterior pituitary makes the kidneys reabsorb more water?", "Antidiuretic hormone (vasopressin)", "Aldosterone", "Cortisol", "Glucagon", "ADH adds water channels to collecting duct cells, concentrating the urine."],
    ["What is the natural pacemaker of the heart?", "Sinoatrial (SA) node", "Atrioventricular (AV) node", "Bundle of His", "Purkinje fibers", "The SA node in the right atrium fires spontaneously and sets the heart rate."],
    ["According to endosymbiotic theory, mitochondria descended from what?", "Free-living bacteria", "Viruses", "Fungi", "Chloroplasts", "Mitochondria have their own circular DNA and bacteria-like ribosomes, clues to their bacterial ancestry."],
    ["In Carl Woese's classification, what are the three domains of life?", "Bacteria, Archaea and Eukarya", "Plants, Animals and Fungi", "Prokaryotes, Protists and Eukaryotes", "Monera, Protista and Animalia", "Comparing ribosomal RNA sequences revealed archaea as a lineage separate from bacteria."],
    ["What did Lamarck propose as a mechanism of evolution?", "Inheritance of acquired characteristics", "Natural selection", "Genetic drift", "Mendelian inheritance", "Lamarck thought traits developed during a lifetime were passed to offspring, an idea later evidence did not support."],
    ["A population founded by a few colonists, carrying only part of the original gene pool, shows what?", "The founder effect", "Gene flow", "Hybrid vigor", "Directional selection", "A small founding group can by chance carry allele frequencies that differ from the source population."],
    ["A species whose effect on its ecosystem is far larger than its abundance suggests is called what?", "A keystone species", "A pioneer species", "An invasive species", "An indicator species", "Removing a keystone species, such as sea otters in kelp forests, can reshape the whole community."],
    ["Which microbial process returns nitrogen gas to the atmosphere?", "Denitrification", "Nitrification", "Nitrogen fixation", "Ammonification", "Denitrifying bacteria reduce nitrate to N2 gas, often in low-oxygen soils."],
    ["Nutrient runoff that triggers algal blooms and oxygen loss in lakes is called what?", "Eutrophication", "Biomagnification", "Desertification", "Acidification", "Excess nitrogen and phosphorus feed algae, whose decay uses up the dissolved oxygen."],
    ["The rising concentration of a persistent toxin at higher levels of a food chain is called what?", "Biomagnification", "Eutrophication", "Succession", "Competitive exclusion", "Persistent chemicals such as DDT become more concentrated with each step up the food chain."],
    ["Bacteria passing DNA directly from cell to cell through a pilus is called what?", "Conjugation", "Transformation", "Transduction", "Binary fission", "In conjugation, a donor cell passes DNA, often a plasmid, to a recipient through direct contact."],
    ["Transfer of bacterial DNA from one cell to another by a virus is called what?", "Transduction", "Conjugation", "Transformation", "Translation", "A phage can accidentally package host DNA and deliver it to the next cell it infects."],
    ["Retroviruses copy their RNA genome into DNA with which enzyme?", "Reverse transcriptase", "DNA ligase", "Helicase", "Primase", "Reverse transcriptase makes DNA from an RNA template, and the DNA is then integrated into the host genome."],
    ["Who set out postulates for proving that a specific microbe causes a specific disease?", "Robert Koch", "Louis Pasteur", "Edward Jenner", "Joseph Lister", "Koch's postulates link a pathogen to a disease through isolation, pure culture and reinfection."],
    ["Penicillin kills bacteria by blocking the synthesis of what?", "The cell wall", "Ribosomes", "Messenger RNA", "The nuclear envelope", "Penicillin inhibits the enzymes that cross-link peptidoglycan in the bacterial cell wall."],
    ["What is the hollow ball of cells formed early in animal development called?", "Blastula", "Gastrula", "Neurula", "Morula", "The blastula is a hollow sphere of cells that forms after cleavage and before gastrulation."],
    ["Which process forms the three germ layers of an animal embryo?", "Gastrulation", "Neurulation", "Cleavage", "Metamorphosis", "During gastrulation, cells move inward to form ectoderm, mesoderm and endoderm."],
    ["What do Hox genes mainly control?", "Body-region identity along the head-tail axis", "Eye color", "Blood sugar levels", "Skin pigmentation", "Hox genes give body regions their identity, so mutations can put legs where a fly's antennae should be."],
    ["Which germ layer gives rise to muscle, bone and blood?", "Mesoderm", "Ectoderm", "Endoderm", "Trophectoderm", "The mesoderm, the middle layer, forms muscles, the skeleton, the heart and blood."],
    ["Which plant hormone closes stomata during drought?", "Abscisic acid", "Auxin", "Gibberellin", "Cytokinin", "Abscisic acid signals guard cells to close the stomata and save water."],
    ["Which plant hormone, made at the shoot tip, drives bending toward light?", "Auxin", "Ethylene", "Abscisic acid", "Cytokinin", "Auxin moves to the shaded side of the shoot and makes those cells elongate."],
    ["In flowering plants, double fertilization produces the embryo and what?", "The endosperm", "The seed coat", "The pollen tube", "The fruit wall", "One sperm fertilizes the egg; the other fuses with the central cell to form the nutritive endosperm."],
    ["In mosses, which generation is the dominant, long-lived one?", "Gametophyte", "Sporophyte", "Both equally", "Mosses have only one generation", "The green, leafy moss is the haploid gametophyte; the sporophyte stays attached to it."],
    ["Red-green color blindness is usually inherited in what way?", "X-linked recessive", "Autosomal dominant", "Y-linked", "Mitochondrial", "The genes lie on the X chromosome, so the condition is far more common in males."],
    ["How is cystic fibrosis inherited?", "Autosomal recessive", "Autosomal dominant", "X-linked dominant", "Y-linked", "A child must inherit two faulty CFTR alleles to have the disease."],
    ["How is Huntington's disease inherited?", "Autosomal dominant", "Autosomal recessive", "X-linked recessive", "Mitochondrial", "One copy of the expanded HTT allele is enough to cause the disease."],
    ["Sickle cell disease is caused by a mutation in the gene for which protein?", "Hemoglobin (beta chain)", "Insulin", "Collagen", "Dystrophin", "A single base change in the beta-globin gene alters hemoglobin so it polymerizes when oxygen is low."],
    ["Carrying one sickle cell allele gives some protection against which disease?", "Malaria", "Tuberculosis", "Cholera", "Influenza", "This heterozygote advantage keeps the allele common where malaria is widespread."],
    ["A point mutation that turns a codon into a stop codon is called what?", "Nonsense mutation", "Missense mutation", "Silent mutation", "Frameshift mutation", "Nonsense mutations cut the protein short."],
    ["What causes a frameshift mutation?", "Inserting or deleting bases, not in a multiple of three", "Any single base substitution", "A change to a synonymous codon", "Duplication of a whole chromosome", "Adding or removing bases in non-triplet numbers shifts every downstream codon."],
    ["CRISPR-Cas systems evolved in bacteria and archaea as a defense against what?", "Viruses and other invading DNA", "Antibiotics", "Ultraviolet light", "Predatory protists", "CRISPR arrays store snippets of past infections that guide Cas nucleases to cut the same invaders."],
    ["Dolly the sheep was cloned using which technique?", "Somatic cell nuclear transfer", "In vitro fertilization", "CRISPR gene editing", "Hybridization", "The nucleus of an adult cell was transferred into an egg whose own nucleus had been removed."],
    ["Hodgkin and Huxley worked out the ionic basis of the action potential using the giant axon of which animal?", "Squid", "Frog", "Sea slug", "Cat", "The squid giant axon is wide enough to put an electrode inside it."],
    ["Barbara McClintock discovered what in maize?", "Transposable elements (jumping genes)", "Chloroplast DNA", "The double helix", "Restriction enzymes", "McClintock showed that some genetic elements move around the genome and change gene activity."],
    ["Which principle did Rudolf Virchow champion?", "Every cell arises from a pre-existing cell", "Life arises from nonliving matter", "Acquired traits are inherited", "Genes are made of protein", "Virchow's phrase omnis cellula e cellula became a pillar of cell theory."],
    ["Which genus of bacteria fixes nitrogen in the root nodules of legumes?", "Rhizobium", "Escherichia", "Streptococcus", "Lactobacillus", "Rhizobia in the nodules supply the plant with fixed nitrogen in exchange for sugars."],
    ["Gram-positive bacteria stain purple because they have what?", "A thick peptidoglycan cell wall", "An outer lipid membrane", "A nucleus", "Chlorophyll", "The thick wall holds on to the crystal violet stain during decolorizing."],
    ["Which brain region links the nervous and endocrine systems by controlling the pituitary?", "Hypothalamus", "Cerebellum", "Occipital lobe", "Medulla oblongata", "The hypothalamus releases hormones that control the pituitary gland."],
  ];
  const BANK = { easy: EASY, medium: MEDIUM, hard: HARD };

  /* ---------------- show rules ---------------- */
  const LADDER = [500, 1000, 2000, 3000, 5000, 8000, 15000, 25000, 50000, 100000, 150000, 250000, 400000, 650000, 1000000];
  const SAFE = [4, 9]; // ladder indices of the two safe havens ($5,000 and $100,000)
  const TIERS = ["easy", "medium", "hard"];
  const TIME = [30, 45, 60];
  const LIFE_ACC = { poll: [0.86, 0.68, 0.5], pi: [0.95, 0.8, 0.6] }; // how often the lifeline points to the right answer, by tier
  const LETTERS = "ABCD";
  const tierIdx = (qi) => Math.min(2, Math.floor(qi / 5));
  const money = (n) => "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const onBead = (c) => (c.dark ? "#081a1c" : "#fff");

  /* ---------------- layout (960 x 600) ----------------
   * These are resting screen rectangles. Each one becomes a 3D object, placed so that the camera at rest sees
   * it exactly here. The camera drifts, so the hit areas are re-projected from the same camera every frame. */
  const QX = 30, QY = 252, QW = 670, QH = 96;
  const BAR = (i) => ({ x: 30 + (i % 2) * 340, y: 362 + Math.floor(i / 2) * 64, w: 330, h: 56 });
  const LIFE = [
    { key: "q", name: "Knockout", x: 300 },
    { key: "x", name: "Lab Meeting", x: 385 },
    { key: "z", name: "Ask your PI", x: 470 },
  ];
  const LIFE_Y = 50, LIFE_R = 22;
  const WALK = { x: 548, y: 26, w: 152, h: 56 };
  const TIMER = { x: 365, y: 172, r: 40 };
  const FOOT = { x: 30, y: 498, w: 670, h: 90 };
  const LOCKBTN = { x: 556, y: 515, w: 132, h: 56 };
  const POLL = { x: 30, y: 114, w: 250, h: 124 }, PIP = { x: 452, y: 114, w: 248, h: 124 };
  const inRect = (m, r) => !!r && m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;
  const ladderY = (i) => 560 - i * 35.2;

  /* ---------------- a small 3D engine ----------------
   * A pinhole camera over a world measured in metres: x to the right, y up (the studio floor is y = 0),
   * z away from where the camera rests. proj() turns a world point into canvas coordinates plus a scale. */
  const F0 = 643, CX = 365, CY = 300, UP3 = [0, 1, 0];
  const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vmul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vnorm = (a) => vmul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
  function lookAt(p, tgt, F = F0, cx = CX, cy = CY) {
    const f = vnorm(vsub(tgt, p)), r = vnorm(vcross(UP3, f)), u = vcross(f, r);
    return { p, f, r, u, F, cx, cy };
  }
  function proj(cam, w) {
    const d = vsub(w, cam.p), z = Math.max(0.05, vdot(d, cam.f)), s = cam.F / z;
    return [cam.cx + vdot(d, cam.r) * s, cam.cy - vdot(d, cam.u) * s, s];
  }
  // the resting camera: 2.6 m up, tilted down toward the stage; the on-screen panels stand 5 m in front of it
  const CAM_H = 2.6, PITCH = 0.28, UI_D = 5;
  const POS0 = [0, CAM_H, 0], PIV0 = [0, CAM_H - Math.sin(PITCH) * UI_D, Math.cos(PITCH) * UI_D];
  const CAM0 = lookAt(POS0, PIV0), UI_S = F0 / UI_D;
  const rc = (u, v, d) => vadd(vadd(vadd(POS0, vmul(CAM0.r, u)), vmul(CAM0.u, v)), vmul(CAM0.f, d));
  const scr = (sx, sy, d = UI_D) => rc(((sx - CX) * d) / F0, ((CY - sy) * d) / F0, d); // the world point seen at (sx, sy), d metres out
  // a slab: its front face is the resting rectangle, extruded th metres away from the camera
  function mkBox(x, y, w, h, th, d = UI_D) {
    const a = scr(x, y, d), b = scr(x + w, y, d), c = scr(x + w, y + h, d), e = scr(x, y + h, d), k = vmul(CAM0.f, th);
    return { x, y, w, h, P: [a, b, c, e, vadd(a, k), vadd(b, k), vadd(c, k), vadd(e, k)] };
  }
  const QBOX = mkBox(QX, QY, QW, QH, 0.42);
  const QTAB = mkBox(QX + 24, QY - 12, 236, 24, 0.1, UI_D - 0.07), QTIER = mkBox(QX + QW - 126, QY - 12, 102, 24, 0.1, UI_D - 0.07);
  const BARBOX = [0, 1, 2, 3].map((i) => { const b = BAR(i); return mkBox(b.x, b.y, b.w, b.h, 0.34); });
  const CONSOLE = mkBox(256, 14, 258, 92, 0.24);
  const PUCKS = LIFE.map((L) => { const b = scr(L.x, LIFE_Y); return { b, f: vadd(b, vmul(CAM0.f, -0.17)), r: (LIFE_R * UI_D) / F0 }; });
  const WALKBOX = mkBox(WALK.x, WALK.y, WALK.w, WALK.h, 0.26);
  const FOOTBOX = mkBox(FOOT.x, FOOT.y, FOOT.w, FOOT.h, 0.3);
  const LOCKBOX = mkBox(LOCKBTN.x, LOCKBTN.y, LOCKBTN.w, LOCKBTN.h, 0.11, UI_D - 0.12);
  const POLLBOX = mkBox(POLL.x, POLL.y, POLL.w, POLL.h, 0.12), PIBOX = mkBox(PIP.x, PIP.y, PIP.w, PIP.h, 0.05);
  const TOWER = mkBox(728, 10, 214, 580, 0.36);
  const RUNGS = Array.from({ length: 15 }, (_, i) => mkBox(737, ladderY(i) - 14, 196, 28, 0.05, UI_D - 0.05));
  const TIMER_W = scr(TIMER.x, TIMER.y), TIMER_B = vadd(TIMER_W, vmul(CAM0.f, 0.3));
  const INTRO_PLAQUE = mkBox(55, 336, 620, 100, 0.3);
  // where the hit areas are right now, from the camera of this frame
  function faceRect(cam, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) { const p = proj(cam, b.P[k]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function geoOf(cam) {
    return {
      bar: BARBOX.map((b) => faceRect(cam, b)),
      life: PUCKS.map((p) => { const a = proj(cam, p.f); return { x: a[0], y: a[1], r: p.r * a[2] }; }),
      walk: faceRect(cam, WALKBOX), foot: faceRect(cam, FOOTBOX), lock: faceRect(cam, LOCKBOX),
    };
  }

  /* the studio set, in world metres */
  const STAGE_Z = 20, PLAT_R = 3.4, PLAT_H = 0.32;
  const WN = 48, WALL_R = 16, WALL_A = 1.45, WALL_Y0 = 1.6, WALL_Y1 = 7.6; // a curved LED wall around the stage
  const wallPt = (k, y) => { const a = -WALL_A + (2 * WALL_A * k) / WN; return [WALL_R * Math.sin(a), y, STAGE_Z + WALL_R * Math.cos(a)]; };
  const TRUSS = { y: 5.5, z: 26, x0: -20, x1: 20 };
  const HEADS = [-12, -8, -4, 0, 4, 8, 12].map((x) => [x, TRUSS.y - 0.45, TRUSS.z]);
  const AUD_ARC = 1.0, AUD_ROWS = 5;
  // tiered seating in an arc behind the stage; the people are fixed, so they are drawn once into a soft layer
  const AUD = (function () {
    let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const rows = [], heads = [];
    for (let j = 0; j < AUD_ROWS; j++) {
      const rad = 9.6 + j * 1.0, y = j * 0.46, hs = [];
      for (let a = -AUD_ARC + 0.04; a < AUD_ARC; a += (0.6 + r() * 0.12) / rad) {
        const rr = rad + (r() - 0.5) * 0.12, p = [rr * Math.sin(a), y + 1.0 + r() * 0.12, STAGE_Z + rr * Math.cos(a)];
        hs.push(p); heads.push(p);
      }
      rows.push({ rad, y, heads: hs });
    }
    return { rows, heads };
  })();
  const AUD_REF = [[-8, 1.5, 30], [8, 1.5, 30]], AUD_REST = AUD_REF.map((p) => proj(CAM0, p));
  const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

  /* word wrap with a small cache (questions and answers don't change between frames) */
  const wrapCache = new Map();
  function wrap(ctx, s, maxW, font) {
    const key = font + "|" + maxW + "|" + s;
    const hit = wrapCache.get(key);
    if (hit) return hit;
    ctx.font = font;
    const out = [];
    let cur = "";
    for (const w of String(s).split(" ")) {
      const t = cur ? cur + " " + w : w;
      if (cur && ctx.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t;
    }
    if (cur) out.push(cur);
    if (wrapCache.size > 400) wrapCache.clear();
    wrapCache.set(key, out);
    return out;
  }
  // largest font that fits: one line if possible, else up to maxLines
  function fit(ctx, s, maxW, sizes, maxLines, weight = 600) {
    for (const sz of sizes) {
      const f = `${weight} ${sz}px ${U.SANS}`, l = wrap(ctx, s, maxW, f);
      if (l.length === 1) return { l, f, sz };
    }
    for (const sz of sizes) {
      const f = `${weight} ${sz}px ${U.SANS}`, l = wrap(ctx, s, maxW, f);
      if (l.length <= maxLines) return { l, f, sz };
    }
    const sz = sizes[sizes.length - 1], f = `${weight} ${sz}px ${U.SANS}`;
    return { l: wrap(ctx, s, maxW, f).slice(0, maxLines), f, sz };
  }

  /* ---------------- show audio ----------------
   * An original synthesized score for the quiz show (no samples, no borrowed melodies): an opening sting,
   * a suspense bed under each question that tightens as the money climbs, a rising build while an answer
   * is locked in, and stings for right, wrong, safe havens, lifelines, walking away and the grand prize.
   * Everything is scheduled a beat at a time from update(), so pausing or leaving the game silences it
   * within a beat. It follows the arcade's mute switch. */
  const SHOW = (function () {
    let ctx = null, out = null, verb = null, noiseBuf = null;
    const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // MIDI note -> Hz
    function ready() {
      if (BA.muted || typeof window === "undefined") return false;
      try {
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
          out = ctx.createGain(); out.gain.value = 0.55; out.connect(comp).connect(ctx.destination);
          // a small synthetic hall: decaying stereo noise as the impulse response
          const len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
          for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
          verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.32; verb.connect(vg).connect(out);
          noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
          const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === "suspended") ctx.resume();
        return true;
      } catch (e) { return false; }
    }
    const now = () => ctx.currentTime;
    function bus(g, wet) { g.connect(out); if (wet && verb) { const s = ctx.createGain(); s.gain.value = wet; g.connect(s).connect(verb); } }
    // one voice: oscillator(s) -> optional lowpass with its own envelope -> amp envelope
    function voice(f, t, dur, o = {}) {
      const type = o.type || "sawtooth", vol = o.vol || 0.05, att = o.att || 0.01, rel = o.rel || 0.25;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + att);
      g.gain.setValueAtTime(vol, t + Math.max(att, dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let node = g;
      if (o.cut) {
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = o.q || 1;
        lp.frequency.setValueAtTime(o.cut, t);
        if (o.cut2) lp.frequency.exponentialRampToValueAtTime(o.cut2, t + (o.cutT || dur));
        lp.connect(g); node = lp;
      }
      (o.det || [0]).forEach((d) => {
        const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(f, t); osc.detune.value = d;
        if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + (o.f2T || dur));
        if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = f * 0.012; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + dur + 0.05); }
        osc.connect(node); osc.start(t); osc.stop(t + dur + 0.05);
      });
      bus(g, o.wet == null ? 0.4 : o.wet);
    }
    function noise(t, dur, o = {}) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = o.ftype || "bandpass"; f.Q.value = o.q || 0.8;
      f.frequency.setValueAtTime(o.f || 3000, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
      const g = ctx.createGain(), vol = o.vol || 0.05;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.att || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g); bus(g, o.wet == null ? 0.3 : o.wet); src.start(t); src.stop(t + dur + 0.05);
    }
    const boom = (t, vol = 0.22, f = 90) => { voice(f, t, 0.9, { type: "sine", vol, f2: 32, f2T: 0.6, att: 0.004, rel: 0.7, wet: 0.15 }); noise(t, 0.12, { f: 180, ftype: "lowpass", vol: vol * 0.5 }); };
    const timp = (t, m, vol = 0.12) => { voice(N(m), t, 0.7, { type: "sine", vol, f2: N(m) * 0.94, att: 0.003, rel: 0.6, wet: 0.3 }); noise(t, 0.06, { f: 400, vol: vol * 0.35 }); };
    const cymbal = (t, dur = 1.6, vol = 0.05, swell = false) => noise(t, dur, { f: 9000, ftype: "highpass", q: 0.5, vol, att: swell ? dur * 0.8 : 0.004, wet: 0.5 });
    const brass = (t, notes, dur, vol = 0.045) => notes.forEach((m) => voice(N(m), t, dur, { vol, att: 0.03, rel: dur * 0.45, cut: 600, cut2: 3200, cutT: 0.12, det: [-7, 6], wet: 0.45 }));
    const bell = (t, m, vol = 0.05, dur = 1.2) => { voice(N(m), t, dur, { type: "sine", vol, att: 0.002, rel: dur * 0.9, wet: 0.6 }); voice(N(m) * 2.76, t, dur * 0.4, { type: "sine", vol: vol * 0.25, att: 0.002, rel: dur * 0.35, wet: 0.6 }); };
    const whoosh = (t, up = true, dur = 0.7, vol = 0.05) => noise(t, dur, { f: up ? 300 : 5000, f2: up ? 6000 : 250, q: 1.6, vol, att: dur * 0.7 });

    // the suspense bed: chord loop i - VI - iv - V in a minor key, one bar of four beats per chord
    const BED = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 55, 58, 62], [45, 52, 57, 61]];
    let bed = { on: false, next: 0, beat: 0, tier: 0 };
    let build = null;
    return {
      get ctx() { return ctx; },
      stopAll() { bed.on = false; build = null; },
      mutedNow() { if (ctx && out) out.gain.setTargetAtTime(BA.muted ? 0 : 0.55, ctx.currentTime, 0.02); },
      intro() { // the opening sting: timpani roll into four brass chords and a cymbal
        if (!ready()) return; const t = now() + 0.05;
        for (let i = 0; i < 14; i++) timp(t + i * 0.055, 38, 0.03 + i * 0.006);
        cymbal(t, 0.9, 0.035, true);
        [[[50, 57, 62, 65], 0.8], [[46, 53, 58, 62], 1.1], [[48, 55, 60, 64], 1.4], [[50, 57, 62, 66, 69], 1.7]].forEach(([ch, dt], i) => {
          brass(t + dt, ch, i === 3 ? 1.6 : 0.34, i === 3 ? 0.05 : 0.042); timp(t + dt, i === 3 ? 38 : 43, 0.11);
        });
        boom(t + 1.7, 0.2); cymbal(t + 1.7, 2.2, 0.06);
      },
      question(qi) { // a question appears: sweep, low hit, and the bed restarts at this level's tension
        if (!ready()) return; const t = now() + 0.02;
        whoosh(t, true, 0.55, 0.04); boom(t + 0.5, 0.16, 70); timp(t + 0.5, 38, 0.1);
        bell(t + 0.52, 74 + (qi % 3) * 2, 0.03, 1.4);
        bed = { on: true, next: t + 1.0, beat: 0, tier: qi < 5 ? 0 : qi < 10 ? 1 : 2, qi };
      },
      select() { if (!ready()) return; const t = now(); bell(t, 81, 0.035, 0.5); voice(N(57), t, 0.18, { type: "triangle", vol: 0.04, wet: 0.2 }); },
      lock(qi, dur) { // lock-in: the bed stops and a tremolo chord climbs while heartbeats quicken
        bed.on = false; if (!ready()) return; const t = now() + 0.02;
        boom(t, 0.14, 60); noise(t, 0.08, { f: 2500, vol: 0.05 });
        const root = 45 + Math.min(qi, 10);
        [0, 7, 12].forEach((iv, k) => voice(N(root + iv), t, dur + 0.1, { vol: 0.03 - k * 0.006, att: dur * 0.6, rel: 0.12, cut: 300, cut2: 4200, cutT: dur, det: [-9, 8], f2: N(root + iv + 5), f2T: dur, vib: 6 + k, wet: 0.4 }));
        noise(t, dur + 0.05, { f: 400, f2: 7000, q: 2.5, vol: 0.025, att: dur * 0.9, wet: 0.4 });
        build = { t0: t, dur, next: t + 0.1 };
      },
      right(safe) {
        bed.on = false; build = null; if (!ready()) return; const t = now() + 0.01;
        brass(t, [62, 66, 69, 74], 0.9, 0.05); timp(t, 38, 0.14); cymbal(t, 1.4, 0.045);
        [74, 78, 81, 86].forEach((m, i) => bell(t + 0.06 + i * 0.07, m, 0.035, 1.0));
        if (safe) { brass(t + 0.55, [55, 62, 67, 71], 0.35, 0.045); brass(t + 0.9, [57, 64, 69, 73], 0.35, 0.045); brass(t + 1.25, [62, 66, 69, 74, 78], 1.8, 0.055); timp(t + 1.25, 38, 0.16); cymbal(t + 1.25, 2.4, 0.06); boom(t + 1.25, 0.18); }
      },
      wrong() {
        bed.on = false; build = null; if (!ready()) return; const t = now() + 0.01;
        boom(t, 0.26, 80);
        [46, 49, 53, 56].forEach((m) => voice(N(m + 12), t, 1.8, { vol: 0.04, att: 0.02, rel: 1.4, cut: 2400, cut2: 220, cutT: 1.6, det: [-12, 10], f2: N(m + 11), f2T: 1.6, wet: 0.5 }));
        voice(N(34), t, 2.2, { type: "triangle", vol: 0.08, att: 0.01, rel: 1.8, wet: 0.3 });
        cymbal(t, 0.8, 0.03);
      },
      lifeline(k) {
        if (!ready()) return; const t = now() + 0.01;
        whoosh(t, true, 0.35, 0.035);
        [69, 76, 81, 88].forEach((m, i) => bell(t + 0.08 + i * 0.06, m, 0.03, 0.9));
        if (k === 0) [0, 0.28].forEach((d) => { voice(N(45), t + 0.45 + d, 0.3, { type: "square", vol: 0.04, f2: N(33), f2T: 0.25, cut: 900, wet: 0.2 }); noise(t + 0.45 + d, 0.2, { f: 1200, f2: 200, vol: 0.04 }); });
        if (k === 1) for (let i = 0; i < 10; i++) noise(t + 0.3 + i * 0.09, 0.14, { f: 500 + Math.random() * 700, q: 3, vol: 0.018, wet: 0.5 }); // the lab murmurs
        if (k === 2) [0, 0.22].forEach((d) => voice(N(76), t + 0.4 + d, 0.16, { type: "sine", vol: 0.04, wet: 0.3 })); // a ring on the PI's line
      },
      walk() {
        bed.on = false; build = null; if (!ready()) return; const t = now() + 0.02;
        brass(t, [53, 60, 65, 69], 2.2, 0.035); bell(t + 0.1, 77, 0.03, 1.8); bell(t + 0.35, 81, 0.025, 1.8); cymbal(t, 2, 0.025, true);
      },
      win() { // the grand prize fanfare
        bed.on = false; build = null; if (!ready()) return; const t = now() + 0.02;
        const seq = [[[62, 66, 69], 0], [[62, 66, 69], 0.18], [[67, 71, 74], 0.36], [[69, 73, 76], 0.72], [[71, 74, 79], 1.08], [[74, 78, 81, 86], 1.44]];
        seq.forEach(([ch, d], i) => { brass(t + d, ch.map((m) => m - 12).concat(ch), i === 5 ? 2.8 : 0.3, 0.035); timp(t + d, i === 5 ? 38 : 45, 0.12); });
        for (let i = 0; i < 16; i++) timp(t + 1.0 + i * 0.03, 38, 0.02 + i * 0.004);
        boom(t + 1.44, 0.24); cymbal(t + 1.44, 3.2, 0.07);
        for (let i = 0; i < 12; i++) bell(t + 1.5 + i * 0.09, [86, 90, 93, 98][i % 4], 0.025, 1.0);
      },
      heartbeat() { if (!ready()) return; const t = now(); voice(N(33), t, 0.16, { type: "sine", vol: 0.16, f2: N(28), att: 0.004, rel: 0.12, wet: 0.1 }); voice(N(33), t + 0.17, 0.14, { type: "sine", vol: 0.1, f2: N(28), att: 0.004, rel: 0.1, wet: 0.1 }); },
      // call every frame: schedules the bed and the lock-in heartbeats a little ahead of time
      update(timerFrac) {
        if (!ctx) { if (bed.on || build) ready(); if (!ctx) return; }
        this.mutedNow();
        if (BA.muted) return;
        const t = ctx.currentTime, ahead = t + 0.15;
        if (bed.on) {
          const bpm = [84, 96, 108][bed.tier] + (timerFrac < 0.25 ? 14 : 0), spb = 60 / bpm;
          if (bed.next < t - 0.5) bed.next = t + 0.05; // resumed after a pause
          while (bed.next < ahead) {
            const b = bed.beat, ch = BED[Math.floor(b / 4) % 4], tt = bed.next;
            if (b % 4 === 0) ch.forEach((m, k) => voice(N(m), tt, spb * 4.05, { vol: k ? 0.014 : 0.02, att: spb * 1.2, rel: spb * 1.5, cut: 500 + bed.tier * 300, det: [-6, 6], wet: 0.6 }));
            voice(N(ch[0] - 12), tt, spb * 0.5, { type: "triangle", vol: 0.07, att: 0.004, rel: spb * 0.4, cut: 500, wet: 0.1 }); // bass pulse
            if (b % 2 === 1) noise(tt, 0.05, { f: 7000, ftype: "highpass", vol: 0.012 + bed.tier * 0.004, wet: 0.1 }); // hi-hat
            if (bed.tier >= 1) { const m = ch[1 + ((b * 2) % 3)] + 12; voice(N(m), tt + spb * 0.5, spb * 0.35, { type: "square", vol: 0.008, cut: 2200, wet: 0.5 }); } // ticking arpeggio
            if (bed.tier >= 2 && b % 4 === 2) bell(tt, ch[3] + 24, 0.012, spb * 3); // a high shimmer
            if (bed.tier >= 2 && b % 8 === 0) timp(tt, 38, 0.05);
            bed.next += spb; bed.beat++;
          }
        }
        if (build) {
          while (build.next < ahead && build.next < build.t0 + build.dur) {
            const p = (build.next - build.t0) / build.dur;
            voice(N(33), build.next, 0.13, { type: "sine", vol: 0.1 + 0.08 * p, f2: N(28), att: 0.004, rel: 0.1, wet: 0.1 });
            build.next += 0.5 - 0.36 * p; // the heart races as the reveal nears
          }
          if (t > build.t0 + build.dur) build = null;
        }
      },
    };
  })();

  function create(api) {
    const decks = { easy: U.shuffle(EASY.slice()), medium: U.shuffle(MEDIUM.slice()), hard: U.shuffle(HARD.slice()) };
    const S = {
      qi: 0, phase: "intro", phaseT: 0, q: null, opts: [], correct: 0, sel: -1, removed: new Set(),
      timer: 30, timerMax: 30, lastSec: 99, timedOut: false, used: [false, false, false], poll: null, pi: null,
      banked: 0, rights: 0, walkT: 0, lockDur: 2, nextTick: 0, done: false, confetti: 0,
      climb: 0, fx: 365, fy: 420, focusW: 0, hover: -1, hoverLife: -1, hoverWalk: false, hoverLock: false, motes: [],
    };
    SHOW.stopAll(); SHOW.intro();
    for (let i = 0; i < 48; i++) S.motes.push({ x: U.rnd(0, 720), y: U.rnd(0, 600), v: U.rnd(6, 22), ph: U.rnd(0, 6.28), s: U.rnd(0.8, 2.2), k: U.rint(0, 6) });

    /* camera and lighting state (visual only). mood weights: calm, locked, right, wrong, gold */
    const V = { cam: CAM0, ucam: CAM0, geo: geoOf(CAM0), mood: [0, 0, 0, 0, 1], push: 0, crane: 0, shake: 0, prev: "intro", q: null, off: [-1, -1, -1, -1] };
    function view(dt) {
      const t = api.t, ph = S.phase;
      if (ph !== V.prev) { if (ph === "reveal" && (S.timedOut || S.sel !== S.correct)) V.shake = 0.7; V.prev = ph; }
      if (V.q !== S.q) { V.q = S.q; V.off = [-1, -1, -1, -1]; }
      for (let i = 0; i < 4; i++) if (S.removed.has(i) && V.off[i] < 0) V.off[i] = t;
      const ok = ph === "won" || (ph === "reveal" && !S.timedOut && S.sel === S.correct);
      const tgt = [ph === "ask" || ph === "choose" ? 1 : 0, ph === "lock" ? 1 : 0, ok && ph !== "won" ? 1 : 0, ph === "reveal" && !ok ? 1 : 0, ph === "won" || ph === "intro" || ph === "walked" ? 1 : 0];
      const k = 1 - Math.exp(-dt * 4);
      for (let i = 0; i < 5; i++) V.mood[i] += (tgt[i] - V.mood[i]) * k;
      V.push += ((ph === "lock" ? 1 : ph === "reveal" ? 0.5 : 0) - V.push) * (1 - Math.exp(-dt * (ph === "lock" ? 1.2 : 2)));
      V.crane += ((ok ? 1 : 0) - V.crane) * (1 - Math.exp(-dt * 1.8));
      V.shake = Math.max(0, V.shake - dt);
      // a slow cinematic orbit around the panels; a dolly-in for the opening, a push-in on lock, a crane up on a right answer
      let ox = 0.42 * Math.sin(t * 0.12) + 0.12 * Math.sin(t * 0.31 + 1), oy = 0.1 * Math.sin(t * 0.17 + 2), oz = 0.2 * Math.sin(t * 0.08 + 0.5);
      if (ph === "intro") { const e = 1 - U.ease(S.phaseT / 2.8); oz -= 2.6 * e; oy += 1.0 * e; ox += 0.8 * e; }
      oz += 0.4 * V.push; oy += 0.36 * V.crane; oz -= 0.15 * V.crane;
      let piv = PIV0;
      if (V.push > 0.01 && S.sel >= 0) { const b = BAR(S.sel), aim = scr(b.x + b.w / 2, b.y + b.h / 2); piv = vadd(PIV0, vmul(vsub(aim, PIV0), 0.2 * V.push)); }
      if (V.shake > 0) { const a = 0.07 * V.shake * V.shake; piv = vadd(piv, [a * Math.sin(t * 61), a * Math.cos(t * 53), 0]); }
      V.cam = lookAt(vadd(vadd(vadd(POS0, vmul(CAM0.r, ox)), vmul(CAM0.u, oy)), vmul(CAM0.f, oz)), piv);
      // the on-screen panels ride a steadier rig (a fraction of the drift) so their text stays easy to read
      const ui = 0.3, uz = (oz - 0.4 * V.push) * 0.3 + 0.1 * V.push; // the ladder must stay on screen, even during the opening dolly
      let upiv = PIV0;
      if (V.shake > 0) { const a = 0.03 * V.shake * V.shake; upiv = vadd(upiv, [a * Math.sin(t * 61), a * Math.cos(t * 53), 0]); }
      V.ucam = lookAt(vadd(vadd(vadd(POS0, vmul(CAM0.r, ox * ui)), vmul(CAM0.u, oy * ui)), vmul(CAM0.f, uz)), upiv);
      V.geo = geoOf(V.ucam);
    }

    const safeAmount = () => SAFE.reduce((a, s) => (S.banked >= LADDER[s] ? LADDER[s] : a), 0);
    const usedCount = () => S.used.filter(Boolean).length;
    const statLine = () => `${S.rights} correct · ${usedCount()} lifeline${usedCount() === 1 ? "" : "s"} used`;
    const answerLine = () => `Answer ${LETTERS[S.correct]}: ${S.opts[S.correct].text}`;

    function hud() {
      api.hud({ Question: `${Math.min(15, S.qi + 1)}/15`, Safe: money(safeAmount()), Lifelines: S.used.map((u) => (u ? "○" : "●")).join("") });
    }

    function newQuestion() {
      const ti = tierIdx(S.qi), tier = TIERS[ti];
      if (!decks[tier].length) decks[tier] = U.shuffle(BANK[tier].slice());
      const q = decks[tier].pop();
      S.q = { text: q[0], why: q[5], tier };
      S.opts = U.shuffle([0, 1, 2, 3].map((k) => ({ text: q[k + 1], ok: k === 0 })));
      S.correct = S.opts.findIndex((o) => o.ok);
      S.sel = -1; S.removed = new Set(); S.poll = null; S.pi = null; S.walkT = 0; S.timedOut = false;
      S.timerMax = TIME[ti]; S.timer = S.timerMax; S.lastSec = 99;
      S.phase = "ask"; S.phaseT = 0;
      SHOW.question(S.qi);
      hud();
    }

    function select(i, byMouse) {
      if (S.phase !== "choose" || S.removed.has(i)) return;
      if (byMouse && S.sel === i) { lock(); return; }
      if (S.sel !== i) SHOW.select();
      S.sel = i;
    }

    function lock() {
      if (S.phase !== "choose" || S.sel < 0) return;
      S.phase = "lock"; S.phaseT = 0; S.walkT = 0;
      S.lockDur = 1.4 + S.qi * 0.11; // the suspense grows with the stakes
      S.nextTick = 0.25;
      SHOW.lock(S.qi, S.lockDur);
    }

    function barCenter(i) { const b = V.geo.bar[i]; return [b.x + b.w / 2, b.y + b.h / 2]; }

    function reveal() {
      S.phase = "reveal"; S.phaseT = 0;
      const c = api.c;
      const ok = !S.timedOut && S.sel === S.correct;
      const [cx, cy] = barCenter(S.correct);
      if (ok) {
        S.rights++;
        S.banked = LADDER[S.qi];
        api.setScore(S.banked);
        api.burst(cx, cy, c.good, 26, 240); api.burst(cx, cy, c.accent2, 14, 180); api.ring(cx, cy, c.good, 70);
        api.float(cx, cy - 40, `+${money(S.banked - (S.qi ? LADDER[S.qi - 1] : 0))}`, c.good, 22);
        if (S.qi === 14) { win(); return; }
        if (SAFE.includes(S.qi)) { SHOW.right(true); api.toast(`Safe haven: ${money(S.banked)} is guaranteed`, "good"); S.confetti = 0.8; }
        else SHOW.right(false);
        hud();
        return;
      }
      // wrong or out of time: leave with the last safe haven
      const final = safeAmount();
      S.done = true;
      api.setScore(final);
      SHOW.wrong(); api.shake();
      if (S.sel >= 0 && !S.timedOut) { const [bx, by] = barCenter(S.sel); api.burst(bx, by, c.bad, 18, 160); }
      api.ring(cx, cy, c.good, 60);
      api.over({
        title: "Grant rejected",
        kicker: S.timedOut ? `Time ran out on question ${S.qi + 1}` : `Question ${S.qi + 1} for ${money(LADDER[S.qi])}`,
        lines: [final ? `You leave with ${money(final)} (safe haven)` : "You leave with $0", answerLine(), S.q.why, statLine()],
        delay: 3.4,
      });
    }

    function win() {
      S.done = true; S.phase = "won"; S.phaseT = 0; S.confetti = 3;
      SHOW.win();
      api.toast("One million dollars of research funding!", "good");
      hud();
      api.over({
        title: "Million-dollar grant!",
        kicker: "All 15 questions answered",
        lines: [`You win ${money(1000000)} in research funding`, statLine(), `Last question: ${S.q.why}`],
        delay: 3.6,
      });
    }

    function walkPress() {
      if (S.phase !== "choose") return;
      if (S.walkT > 0) walkAway();
      else { S.walkT = 3.5; api.sfx("tick"); }
    }

    function walkAway() {
      S.done = true; S.phase = "walked"; S.phaseT = 0; S.walkT = 0;
      api.setScore(S.banked);
      SHOW.walk();
      const [cx, cy] = barCenter(S.correct);
      api.ring(cx, cy, api.c.good, 60);
      api.over({
        title: `You walk away with ${money(S.banked)}`,
        kicker: `Walked away at question ${S.qi + 1}`,
        lines: [`The answer was ${LETTERS[S.correct]}: ${S.opts[S.correct].text}`, S.q.why, `Next rung would have paid ${money(LADDER[S.qi])}`, statLine()],
        delay: 2.6,
      });
    }

    function useLife(k) {
      if (S.phase !== "choose" || S.used[k]) return;
      S.used[k] = true;
      SHOW.lifeline(k);
      const ti = tierIdx(S.qi), c = api.c;
      const avail = [0, 1, 2, 3].filter((i) => !S.removed.has(i));
      const wrongs = avail.filter((i) => i !== S.correct);
      const L = V.geo.life[k];
      api.ring(L.x, L.y, c.p[2], 46);
      if (k === 0) { // Knockout: two wrong answers vanish
        U.shuffle(wrongs).slice(0, 2).forEach((i) => {
          S.removed.add(i);
          const [bx, by] = barCenter(i);
          api.burst(bx, by, c.faint, 12, 140);
        });
        if (S.removed.has(S.sel)) S.sel = -1;
        if (S.poll) S.poll.vals = normalize(S.poll.vals.map((v, i) => (S.removed.has(i) ? 0 : v)), S.correct);
      } else if (k === 1) { // Lab Meeting: a poll of colleagues
        const lead = Math.random() < LIFE_ACC.poll[ti] || !wrongs.length ? S.correct : U.pick(wrongs);
        const w = [0, 0, 0, 0];
        avail.forEach((i) => { w[i] = U.rnd(4, 18); });
        w[lead] += [U.rnd(45, 70), U.rnd(30, 50), U.rnd(16, 32)][ti];
        if (lead !== S.correct) w[S.correct] += U.rnd(5, 18); // the right answer still draws some votes
        S.poll = { vals: normalize(w, lead), t: 0 };
      } else { // Ask your PI: a hint with a stated confidence
        const right = Math.random() < LIFE_ACC.pi[ti] || !wrongs.length;
        const pick = right ? S.correct : U.pick(wrongs);
        const conf = right ? [U.rint(86, 98), U.rint(64, 92), U.rint(45, 82)][ti] : U.rint(30, 62);
        const Lt = LETTERS[pick];
        const msg = conf >= 85 ? U.pick([`It's ${Lt}. I teach this every spring.`, `${Lt}, no question. It's in every textbook.`, `Easy one: ${Lt}. Now back to your bench.`])
          : conf >= 64 ? U.pick([`I'm fairly sure it's ${Lt}.`, `I'd go with ${Lt}, but double-check me.`, `Probably ${Lt}. That's what I remember.`])
          : U.pick([`Not my field... maybe ${Lt}? Don't quote me.`, `Hmm. I lean ${Lt}, but I'm guessing.`, `Could be ${Lt}. Ask a postdoc to be sure.`]);
        S.pi = { pick, conf, msg, t: 0 };
      }
      hud();
    }

    function normalize(w, favor) {
      const tot = w.reduce((a, b) => a + b, 0) || 1;
      const v = w.map((x) => Math.round((x / tot) * 100));
      v[favor] += 100 - v.reduce((a, b) => a + b, 0);
      return v;
    }

    return {
      _S: S, _V: V, // for tests
      update(dt, input) {
        const m = input.mouse;
        S.phaseT += dt;
        view(dt);
        SHOW.update(S.phase === "choose" ? S.timer / S.timerMax : 1);
        for (const p of S.motes) {
          p.y -= p.v * dt; p.x += Math.sin(api.t * 0.7 + p.ph) * 6 * dt;
          if (p.y < -6) { p.y = 606; p.x = U.rnd(0, 720); }
        }
        S.climb += (S.qi - S.climb) * (1 - Math.exp(-dt * 6));
        if (S.poll) S.poll.t += dt;
        if (S.pi) S.pi.t += dt;
        if (S.walkT > 0) S.walkT = Math.max(0, S.walkT - dt);
        // spotlights converge on the locked answer
        const aim = (S.phase === "lock" || S.phase === "reveal" || S.phase === "walked" || S.phase === "won") && S.q;
        const ai = S.phase === "walked" || S.timedOut || S.phase === "won" ? S.correct : S.sel >= 0 ? S.sel : S.correct;
        if (aim) { const [ax, ay] = barCenter(ai); S.fx = ax; S.fy = ay; }
        S.focusW += ((aim ? 1 : 0) - S.focusW) * (1 - Math.exp(-dt * 3));
        if (S.confetti > 0) {
          S.confetti -= dt;
          if (Math.random() < dt * 14) api.burst(U.rnd(60, 680), U.rnd(90, 320), api.c.p[U.rint(0, 6)], 16, 200, 1.0, 3.5);
        }
        S.hover = -1; S.hoverLife = -1; S.hoverWalk = false; S.hoverLock = false;
        if (S.done) return;

        if (S.phase === "intro") {
          if ((S.phaseT > 0.5 && (input.anyHit(" ", "1", "2", "3", "4") || m.clicked)) || S.phaseT > 6) newQuestion();
          return;
        }
        if (S.phase === "ask") { if (S.phaseT >= 1.0) { S.phase = "choose"; S.phaseT = 0; } return; }

        if (S.phase === "choose") {
          S.timer -= dt;
          const sec = Math.ceil(S.timer);
          if (sec !== S.lastSec) { S.lastSec = sec; if (sec <= 5 && sec > 0) SHOW.heartbeat(); }
          if (S.timer <= 0) { S.timer = 0; S.timedOut = true; api.toast("Time's up!", "bad"); reveal(); return; }
          for (let i = 0; i < 4; i++) if (input.anyHit(String(i + 1), "abcd"[i])) select(i, false);
          if (input.hit(" ")) lock();
          LIFE.forEach((L, k) => { if (input.hit(L.key)) useLife(k); });
          if (input.hit("w")) walkPress();
          if (S.phase !== "choose") return;
          // mouse
          const G = V.geo; // hit areas, projected from this frame's camera
          for (let i = 0; i < 4; i++) if (!S.removed.has(i) && inRect(m, G.bar[i])) S.hover = i;
          LIFE.forEach((L, k) => { const p = G.life[k]; if (!S.used[k] && U.dist(m.x, m.y, p.x, p.y) < p.r + 4) S.hoverLife = k; });
          S.hoverWalk = inRect(m, G.walk) || (S.walkT > 0 && inRect(m, G.foot));
          S.hoverLock = S.sel >= 0 && S.walkT <= 0 && inRect(m, G.lock);
          if (m.clicked) {
            if (S.walkT > 0 && inRect(m, G.foot)) walkAway();
            else if (S.hover >= 0) select(S.hover, true);
            else if (S.hoverLife >= 0) useLife(S.hoverLife);
            else if (inRect(m, G.walk)) walkPress();
            else if (S.hoverLock) lock();
          }
          return;
        }
        if (S.phase === "lock") {
          if (S.phaseT >= S.nextTick) { // rising, quickening ticks
            S.nextTick += U.lerp(0.42, 0.1, U.clamp(S.phaseT / S.lockDur, 0, 1));
          }
          if (S.phaseT >= S.lockDur) reveal();
          return;
        }
        if (S.phase === "reveal") {
          if ((S.phaseT > 0.8 && (input.hit(" ") || m.clicked)) || S.phaseT > 16) { S.qi++; newQuestion(); }
        }
      },

      draw(ctx) {
        const c = api.c, t = api.t;
        ensure(c);
        try { const a = ctx.getTransform ? ctx.getTransform().a : 1; R.px = typeof a === "number" && a > 0 ? a : 1; } catch (e) { R.px = 1; }
        drawStudio(ctx, c, t, S, V);
        const VU = { cam: V.ucam, off: V.off, mood: V.mood }; // the panels use the steadier camera
        drawLadder(ctx, c, t, S, VU);
        if (S.phase === "intro") { drawIntro(ctx, c, t, S, VU); grain(ctx, c, t); return; }
        drawLogo(ctx, c, t, VU);
        drawLifelines(ctx, c, t, S, VU);
        drawWalk(ctx, c, t, S, VU);
        drawTimer(ctx, c, t, S, VU);
        if (S.poll) drawPoll(ctx, c, t, S, VU);
        if (S.pi) drawPI(ctx, c, t, S, VU);
        drawQuestion(ctx, c, t, S, VU);
        for (let i = 0; i < 4; i++) drawBar(ctx, c, t, S, VU, i);
        drawFooter(ctx, c, t, S, VU);
        grain(ctx, c, t);
      },
    };
  }

  /* ---------------- drawing: a prime-time studio, projected from 3D ----------------
   * Back to front: the LED wall and its reflection in the glossy floor, the audience (a pre-blurred layer, out of
   * focus), the lighting truss and its beams, the contestant platform, bloom, then the on-screen objects (slabs
   * extruded toward the back, text on their front faces), and finally a little film grain. */
  const HI = (c) => (c.dark ? c.ink : c.bg2), LO = (c) => (c.dark ? c.bg : c.ink);
  const R = { key: null, px: 1 };
  const mkc = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };
  // offscreen buffers, rebuilt when the theme changes
  function ensure(c) {
    if (R.key === c.dark) return R;
    R.key = c.dark;
    const dk = c.dark;
    if (!R.lo) {
      R.lo = mkc(80, 20); R.lox = R.lo.getContext("2d");
      R.hi = mkc(480, 120); R.hix = R.hi.getContext("2d");
      R.mask = mkc(480, 120); R.maskx = R.mask.getContext("2d");
      R.glow = mkc(240, 150); R.gx = R.glow.getContext("2d");
      R.g2 = mkc(120, 75); R.g2x = R.g2.getContext("2d");
      R.g3 = mkc(60, 38); R.g3x = R.g3.getContext("2d");
      R.far = mkc(374, 240); R.farx = R.far.getContext("2d");
      R.haze = mkc(192, 120); R.hazex = R.haze.getContext("2d");
      R.grain = mkc(200, 200); R.grainx = R.grain.getContext("2d");
      try { const tc = mkc(2, 2).getContext("2d"); tc.filter = "blur(1px)"; R.blur = tc.filter === "blur(1px)"; } catch (e) { R.blur = false; }
    }
    let sd = 11; const sr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // the LED wall's dot matrix: gaps between pixels, and darker seams between tiles
    let g = R.maskx; g.clearRect(0, 0, 480, 120);
    g.fillStyle = dk ? U.alpha(c.bg, 0.6) : U.alpha(c.ink, 0.06);
    for (let x = 0; x < 480; x += 6) g.fillRect(x, 0, 1, 120);
    for (let y = 0; y < 120; y += 6) g.fillRect(0, y, 480, 1);
    g.fillStyle = dk ? U.alpha(c.bg, 0.95) : U.alpha(c.ink, 0.14);
    for (let x = 0; x < 480; x += 60) g.fillRect(x, 0, 2, 120);
    for (let y = 0; y < 120; y += 40) g.fillRect(0, y, 480, 2);
    // haze: soft clouds of scattered light
    g = R.hazex; g.clearRect(0, 0, 192, 120);
    for (let i = 0; i < 36; i++) {
      const x = sr() * 192, y = 8 + sr() * 104, r = 10 + sr() * 30, rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, U.alpha(HI(c), 0.5)); rg.addColorStop(1, U.alpha(HI(c), 0));
      g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // film grain
    g = R.grainx; g.clearRect(0, 0, 200, 200);
    [c.ink, c.bg].forEach((col) => { g.fillStyle = col; for (let i = 0; i < 4200; i++) { g.globalAlpha = 0.3 + sr() * 0.7; g.fillRect((sr() * 200) | 0, (sr() * 200) | 0, 1, 1); } });
    g.globalAlpha = 1;
    buildFar(c);
    return R;
  }

  function poly(ctx, pts, close) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); }
    if (close) ctx.closePath();
  }
  // points around the stage centre: angle 0 points away from the camera
  function arcPts(cam, r, y, a0, a1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; out.push(proj(cam, [r * Math.sin(a), y, STAGE_Z + r * Math.cos(a)])); }
    return out;
  }

  // the audience, drawn once from the resting camera at a third of the size: upscaling it softens it like a shallow focus
  const FAR = { x0: -80, y0: -60, w: 1120, h: 720, s: 1 / 3 };
  function buildFar(c) {
    const g = R.farx, dk = c.dark, cam = CAM0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 374, 240);
    g.setTransform(FAR.s, 0, 0, FAR.s, -FAR.x0 * FAR.s, -FAR.y0 * FAR.s);
    for (let j = AUD_ROWS - 1; j >= 0; j--) {
      const row = AUD.rows[j], rf = row.rad - 0.5, y = row.y;
      const topE = arcPts(cam, rf, y, -AUD_ARC, AUD_ARC, 24), back = arcPts(cam, rf + 1.0, y, -AUD_ARC, AUD_ARC, 24), foot = arcPts(cam, rf, 0, -AUD_ARC, AUD_ARC, 24);
      // the step's tread, then its riser
      poly(g, topE.concat(back.slice().reverse()), true); g.fillStyle = dk ? c.bg2 : U.alpha(c.faint, 0.3); g.fill();
      poly(g, topE.concat(foot.slice().reverse()), true); g.fillStyle = dk ? c.bg : U.alpha(c.dim, 0.3); g.fill();
      poly(g, topE); g.strokeStyle = U.alpha(c.p[2], dk ? 0.55 : 0.4); g.lineWidth = 2; g.stroke();
      for (const h of row.heads) {
        const p = proj(cam, h), s = p[2], sh = proj(cam, [h[0], h[1] - 0.34, h[2]]);
        g.fillStyle = dk ? c.bg : U.alpha(c.dim, 0.55);
        g.beginPath(); g.ellipse(sh[0], sh[1] + 0.1 * s, 0.24 * s, 0.2 * s, 0, Math.PI, Math.PI * 2); g.lineTo(sh[0] + 0.24 * s, sh[1] + 0.45 * s); g.lineTo(sh[0] - 0.24 * s, sh[1] + 0.45 * s); g.closePath(); g.fill();
        g.beginPath(); g.arc(p[0], p[1], 0.12 * s, 0, Math.PI * 2); g.fill();
        if (dk) { g.strokeStyle = U.alpha(c.p[3], 0.5); g.lineWidth = 1.2; g.beginPath(); g.arc(p[0], p[1], 0.12 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      }
    }
  }
  function drawFar(ctx, cam) {
    const pa = proj(cam, AUD_REF[0]), pb = proj(cam, AUD_REF[1]), A = AUD_REST[0], B = AUD_REST[1];
    const sc = (pb[0] - pa[0]) / (B[0] - A[0]), tx = pa[0] - A[0] * sc, ty = (pa[1] + pb[1] - (A[1] + B[1]) * sc) / 2;
    ctx.drawImage(R.far, tx + FAR.x0 * sc, ty + FAR.y0 * sc, FAR.w * sc, FAR.h * sc);
  }

  // the dominant lighting cue: calm blue while asking, amber locked, green right, red wrong, gold for the big moments
  function moodCol(c, V) {
    const m = V.mood; let k = 0;
    for (let i = 1; i < 5; i++) if (m[i] > m[k]) k = i;
    return [c.p[3], c.warn, c.good, c.bad, c.accent2][k];
  }

  // the LED wall's picture: an original animated double helix with drifting cells, flooded by the lighting cue
  function paintLed(c, t, V) {
    const g = R.lox, W = 80, H = 20, dk = c.dark, m = V.mood;
    g.globalAlpha = 1; g.fillStyle = dk ? c.bg : c.bg2; g.fillRect(0, 0, W, H);
    const wash = g.createLinearGradient(0, 0, W, 0);
    wash.addColorStop(0, U.alpha(c.p[2], dk ? 0.4 : 0.16)); wash.addColorStop(0.5, U.alpha(c.p[3], dk ? 0.16 : 0.06)); wash.addColorStop(1, U.alpha(c.p[2], dk ? 0.4 : 0.16));
    g.fillStyle = wash; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) {
      const x = ((i * 13.7 + t * (1.2 + i * 0.15)) % (W + 12)) - 6, y = 4 + ((i * 7.3) % 12) + Math.sin(t * 0.6 + i) * 1.5, r = 1.8 + (i % 3);
      g.strokeStyle = U.alpha(c.p[0], dk ? 0.5 : 0.35); g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    }
    const ph = t * 1.3, amp = 5.4, mid = 10, bp = [c.A, c.T, c.G, c.C];
    for (let x = 1; x < W; x += 3) {
      const s = Math.sin(x * 0.17 + ph);
      g.strokeStyle = U.alpha(bp[((x / 3) | 0) % 4], 0.35 + 0.45 * Math.abs(Math.cos(x * 0.17 + ph)));
      g.lineWidth = 1; g.beginPath(); g.moveTo(x + 0.5, mid + amp * s); g.lineTo(x + 0.5, mid - amp * s); g.stroke();
    }
    [[1, c.p[3]], [-1, c.p[5]]].forEach(([sg, col]) => {
      g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath();
      for (let x = 0; x <= W; x += 2) { const y = mid + sg * amp * Math.sin(x * 0.17 + ph); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
    });
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    [[c.warn, m[1] * (0.3 + 0.3 * pulse)], [c.good, m[2] * 0.55], [c.bad, m[3] * 0.6], [c.accent2, m[4] * 0.3]].forEach(([col, a]) => {
      if (a > 0.01) { g.fillStyle = U.alpha(col, a * (dk ? 1 : 0.6)); g.fillRect(0, 0, W, H); }
    });
    const sp = m[2] + m[4];
    if (sp > 0.05) for (let i = 0; i < 16; i++) { const k = Math.floor(t * 9); g.fillStyle = U.alpha(dk ? c.ink : c.p[4], Math.min(1, sp)); g.fillRect((i * 37 + k * 11) % W, (i * 13 + k * 7) % H, 1, 1); }
    const h = R.hix; h.imageSmoothingEnabled = false; h.drawImage(R.lo, 0, 0, 480, 120); h.imageSmoothingEnabled = true; h.drawImage(R.mask, 0, 0);
  }
  // map a texture onto the curved wall, one vertical strip at a time
  function wallTex(ctx, tex, tw, th, top, bot, step) {
    const sw = (tw / WN) * step;
    for (let k = 0; k + step <= WN; k += step) {
      const a = top[k], b = top[k + step], l = bot[k], r = bot[k + step];
      const vx = (l[0] - a[0] + r[0] - b[0]) / 2, vy = (l[1] - a[1] + r[1] - b[1]) / 2;
      ctx.save(); ctx.transform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, vx / th, vy / th, a[0], a[1]);
      ctx.drawImage(tex, (k * tw) / WN, 0, sw, th, 0, 0, sw * 1.05, th); ctx.restore();
    }
  }

  function drawStudio(ctx, c, t, S, V) {
    const cam = V.cam, dk = c.dark, m = V.mood, mc = moodCol(c, V), gx = R.gx, lo = LO(c);
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, 240, 150); gx.setTransform(0.25, 0, 0, 0.25, 0, 0); gx.globalAlpha = 1;
    let g = ctx.createLinearGradient(0, 0, 0, 600);
    g.addColorStop(0, c.bg); g.addColorStop(0.3, c.bg2); g.addColorStop(1, c.bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
    paintLed(c, t, V);
    const top = [], bot = [], mtop = [], mbot = [], flo = [];
    for (let k = 0; k <= WN; k++) {
      top.push(proj(cam, wallPt(k, WALL_Y1))); bot.push(proj(cam, wallPt(k, WALL_Y0))); flo.push(proj(cam, wallPt(k, 0)));
      mtop.push(proj(cam, wallPt(k, -WALL_Y1))); mbot.push(proj(cam, wallPt(k, -WALL_Y0)));
    }
    // a glossy floor that mirrors the wall
    ctx.beginPath(); ctx.moveTo(-80, flo[0][1]); flo.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(1040, flo[WN][1]); ctx.lineTo(1040, 640); ctx.lineTo(-80, 640); ctx.closePath();
    g = ctx.createLinearGradient(0, flo[WN / 2][1], 0, 420);
    g.addColorStop(0, dk ? c.bg2 : c.bg); g.addColorStop(1, dk ? c.bg : c.bg2);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.globalAlpha = dk ? 0.42 : 0.3; wallTex(ctx, R.lo, 80, 20, mtop, mbot, 2); ctx.globalAlpha = 1;
    g = ctx.createLinearGradient(0, flo[WN / 2][1], 0, flo[WN / 2][1] + 170);
    g.addColorStop(0, U.alpha(dk ? c.bg : c.bg2, 0.05)); g.addColorStop(1, U.alpha(dk ? c.bg : c.bg2, 0.92));
    ctx.fillStyle = g; ctx.fillRect(-80, 0, 1120, 640);
    floorLines(ctx, c, cam, t, mc);
    ctx.restore();
    // the wall, its skirt and its trims
    wallTex(ctx, R.hi, 480, 120, top, bot, 1);
    gx.globalAlpha = dk ? 0.7 : 0.35; wallTex(gx, R.lo, 80, 20, top, bot, 6); gx.globalAlpha = 1;
    poly(ctx, bot.concat(flo.slice().reverse()), true); ctx.fillStyle = dk ? c.bg : c.bg2; ctx.fill();
    if (!dk) { ctx.fillStyle = U.alpha(c.ink, 0.07); ctx.fill(); }
    ctx.lineJoin = "round";
    poly(ctx, top); ctx.strokeStyle = dk ? c.bg : c.faint; ctx.lineWidth = 7; ctx.stroke();
    poly(ctx, bot); ctx.lineWidth = 3.5; ctx.stroke();
    [ctx, gx].forEach((q, i) => { poly(q, bot); q.strokeStyle = U.alpha(mc, i ? 0.9 : 0.85); q.lineWidth = i ? 5 : 1.6; q.stroke(); poly(q, top.map((p) => [p[0], p[1] + 4])); q.strokeStyle = U.alpha(c.p[2], 0.6); q.lineWidth = i ? 4 : 1.2; q.stroke(); });
    // the audience: out of focus, rim-lit by the wall
    drawFar(ctx, cam);
    flashes(ctx, gx, c, cam, t);
    // the lighting truss and its moving heads
    const ta = proj(cam, [TRUSS.x0, TRUSS.y, TRUSS.z]), tb = proj(cam, [TRUSS.x1, TRUSS.y, TRUSS.z]);
    const tc = proj(cam, [TRUSS.x0, TRUSS.y + 0.55, TRUSS.z]), td = proj(cam, [TRUSS.x1, TRUSS.y + 0.55, TRUSS.z]);
    ctx.strokeStyle = dk ? c.bg : c.dim; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(ta[0], ta[1]); ctx.lineTo(tb[0], tb[1]); ctx.moveTo(tc[0], tc[1]); ctx.lineTo(td[0], td[1]);
    for (let i = 0; i <= 40; i++) { const p = proj(cam, [TRUSS.x0 + i, TRUSS.y + (i % 2 ? 0.55 : 0), TRUSS.z]); ctx.lineTo(p[0], p[1]); }
    ctx.stroke();
    ctx.strokeStyle = U.alpha(dk ? c.dim : c.bg2, dk ? 0.35 : 0.8); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(tc[0], tc[1] - 1); ctx.lineTo(td[0], td[1] - 1); ctx.stroke();
    // the contestant platform
    platform(ctx, gx, c, cam, t, mc);
    // beams: additive cones with dust, converging on the platform while an answer is locked
    const foc = S.focusW, wide = m[2] + m[4], dim = 1 - 0.5 * m[3];
    ctx.save(); ctx.globalCompositeOperation = dk ? "lighter" : "source-over";
    HEADS.forEach((H, k) => {
      let tx = H[0] * 0.42 + 2.4 * Math.sin(t * 0.37 + k * 1.7), tz = STAGE_Z - 0.5 + 3 * Math.cos(t * 0.29 + k * 1.1);
      tx += wide * 5 * Math.sin(t * 2.2 + k * 0.9); tz += wide * 2 * Math.cos(t * 1.7 + k);
      tx = U.lerp(tx, 0.8 * Math.cos(k * 0.9 + t * 0.8), foc); tz = U.lerp(tz, STAGE_Z + 0.8 * Math.sin(k * 0.9 + t * 0.8), foc);
      const L = proj(cam, H), rb = 1.0 + 0.35 * foc, ct = proj(cam, [tx, 0, tz]);
      const a = proj(cam, [tx - rb, 0, tz]), b = proj(cam, [tx + rb, 0, tz]);
      const col = m[0] > 0.5 && k % 2 ? c.p[2] : mc, lw = 0.12 * L[2];
      const gr = ctx.createLinearGradient(L[0], L[1], ct[0], ct[1]);
      gr.addColorStop(0, U.alpha(col, (dk ? 0.3 : 0.12) * dim)); gr.addColorStop(1, U.alpha(col, (dk ? 0.05 : 0.02) * dim));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(L[0] - lw, L[1]); ctx.lineTo(L[0] + lw, L[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.closePath(); ctx.fill();
      const rx = Math.max(1, Math.abs(b[0] - a[0]) / 2), ry = Math.max(1, Math.abs(proj(cam, [tx, 0, tz - rb])[1] - proj(cam, [tx, 0, tz + rb])[1]) / 2);
      [ctx, gx].forEach((q, i) => {
        q.save(); q.translate(ct[0], ct[1]); q.scale(1, ry / rx);
        const hg = q.createRadialGradient(0, 0, 0, 0, 0, rx);
        hg.addColorStop(0, U.alpha(col, (dk ? 0.5 : 0.2) * dim * (i ? 0.8 : 1))); hg.addColorStop(1, U.alpha(col, 0));
        q.fillStyle = hg; q.beginPath(); q.arc(0, 0, rx, 0, Math.PI * 2); q.fill(); q.restore();
      });
      for (let j = 0; j < 7; j++) {
        const u = (j / 7 + t * 0.05 * (1 + (k % 3) * 0.3)) % 1, wob = hash(j * 7 + k * 31) - 0.5;
        const px = U.lerp(L[0], ct[0], u) + wob * rx * u * 1.4, py = U.lerp(L[1], ct[1], u);
        ctx.fillStyle = U.alpha(dk ? c.ink : col, (dk ? 0.5 : 0.3) * Math.sin(u * Math.PI) * dim);
        ctx.fillRect(px, py, 1.5, 1.5);
      }
      // the fixture itself: a yoke, a head and a bright lens
      ctx.globalCompositeOperation = "source-over";
      const s = L[2];
      ctx.fillStyle = dk ? c.bg : c.dim; U.roundRect(ctx, L[0] - 0.3 * s, L[1] - 0.42 * s, 0.6 * s, 0.16 * s, 0.05 * s); ctx.fill();
      ctx.beginPath(); ctx.arc(L[0], L[1] - 0.06 * s, 0.22 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dk ? c.ink : col; ctx.beginPath(); ctx.arc(L[0], L[1], 0.11 * s, 0, Math.PI * 2); ctx.fill();
      gx.fillStyle = U.alpha(col, 1); gx.beginPath(); gx.arc(L[0], L[1], 0.5 * s, 0, Math.PI * 2); gx.fill();
      ctx.globalCompositeOperation = dk ? "lighter" : "source-over";
    });
    ctx.restore();
    // haze and floating dust
    ctx.save(); ctx.globalCompositeOperation = dk ? "lighter" : "source-over";
    ctx.globalAlpha = dk ? 0.06 : 0.28;
    ctx.drawImage(R.haze, -120 + 60 * Math.sin(t * 0.05), -20, 1200, 380);
    ctx.drawImage(R.haze, -200 - 80 * Math.sin(t * 0.04 + 1), 40, 1300, 300);
    ctx.globalAlpha = 1;
    for (const p of S.motes) {
      if (p.y > 330) continue;
      ctx.fillStyle = U.alpha(dk ? c.ink : c.p[3], (0.12 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2.4 + p.ph))) * (dk ? 0.8 : 0.4));
      ctx.fillRect(p.x, p.y, p.s * 0.8, p.s * 0.8);
    }
    ctx.restore();
    bloom(ctx, c);
    // vignette on the set (the on-screen panels stay crisp on top)
    g = ctx.createRadialGradient(380, 260, 230, 380, 260, 640);
    g.addColorStop(0, U.alpha(dk ? c.bg : c.faint, 0)); g.addColorStop(1, U.alpha(dk ? c.bg : c.faint, dk ? 0.85 : 0.3));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
    void lo;
  }

  function floorLines(ctx, c, cam, t, mc) {
    const dk = c.dark, gx = R.gx;
    ctx.lineWidth = 1; ctx.strokeStyle = dk ? U.alpha(c.p[3], 0.09) : U.alpha(c.ink, 0.06);
    ctx.beginPath();
    for (let x = -24; x <= 24; x += 3) { const a = proj(cam, [x, 0, 7]), b = proj(cam, [x, 0, 37]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    for (let z = 8; z <= 36; z += 3) { const a = proj(cam, [-26, 0, z]), b = proj(cam, [26, 0, z]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    ctx.stroke();
    // light strips inlaid in the floor: two rings and spokes around the platform, with a chasing pulse
    [5, 7.4].forEach((r, i) => {
      const pts = arcPts(cam, r, 0.01, 0, Math.PI * 2, 72);
      [ctx, gx].forEach((q, j) => { poly(q, pts, true); q.strokeStyle = U.alpha(i ? c.p[2] : mc, dk ? (j ? 0.6 : 0.6) : 0.4); q.lineWidth = j ? 5 : 1.4; q.stroke(); });
    });
    ctx.beginPath();
    for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2, p = proj(cam, [3.7 * Math.sin(a), 0.01, STAGE_Z + 3.7 * Math.cos(a)]), q = proj(cam, [7.4 * Math.sin(a), 0.01, STAGE_Z + 7.4 * Math.cos(a)]); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
    ctx.strokeStyle = U.alpha(c.p[2], dk ? 0.22 : 0.16); ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a = t * 0.9 + (k * Math.PI * 2) / 3, p = proj(cam, [5 * Math.sin(a), 0.01, STAGE_Z + 5 * Math.cos(a)]);
      ctx.fillStyle = U.alpha(dk ? c.ink : mc, 0.9); ctx.beginPath(); ctx.arc(p[0], p[1], 0.06 * p[2], 0, Math.PI * 2); ctx.fill();
      gx.fillStyle = U.alpha(mc, 1); gx.beginPath(); gx.arc(p[0], p[1], 0.3 * p[2], 0, Math.PI * 2); gx.fill();
    }
  }

  function platform(ctx, gx, c, cam, t, mc) {
    const dk = c.dark, n = 48, topR = arcPts(cam, PLAT_R, PLAT_H, 0, Math.PI * 2, n), botR = arcPts(cam, PLAT_R, 0, 0, Math.PI * 2, n);
    const f0 = n / 4, f1 = (3 * n) / 4;
    // the rim's reflection in the floor
    poly(ctx, arcPts(cam, PLAT_R, -PLAT_H, Math.PI / 2, Math.PI * 1.5, 24)); ctx.strokeStyle = U.alpha(mc, dk ? 0.35 : 0.2); ctx.lineWidth = 3; ctx.stroke();
    const side = topR.slice(f0, f1 + 1).concat(botR.slice(f0, f1 + 1).reverse());
    let g = ctx.createLinearGradient(0, topR[n / 2][1], 0, botR[n / 2][1]);
    g.addColorStop(0, dk ? c.panel : c.bg2); g.addColorStop(1, dk ? c.bg : c.faint);
    poly(ctx, side, true); ctx.fillStyle = g; ctx.fill();
    poly(ctx, topR, true); ctx.fillStyle = dk ? c.bg2 : c.bg; ctx.fill();
    const ctr = proj(cam, [0, PLAT_H, STAGE_Z]), rx = Math.max(2, Math.abs(topR[f0][0] - topR[f1][0]) / 2), ry = Math.max(1, Math.abs(topR[0][1] - topR[n / 2][1]) / 2);
    ctx.save(); ctx.translate(ctr[0], ctr[1]); ctx.scale(1, ry / rx);
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, U.alpha(mc, dk ? 0.4 : 0.22)); g.addColorStop(0.7, U.alpha(mc, dk ? 0.1 : 0.05)); g.addColorStop(1, U.alpha(mc, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    poly(ctx, arcPts(cam, PLAT_R * 0.66, PLAT_H + 0.005, 0, Math.PI * 2, 40), true); ctx.strokeStyle = U.alpha(c.p[2], dk ? 0.5 : 0.4); ctx.lineWidth = 1; ctx.stroke();
    [ctx, gx].forEach((q, i) => {
      poly(q, topR, true); q.strokeStyle = U.alpha(mc, 1); q.lineWidth = i ? 6 : 2; q.stroke();
      poly(q, botR.slice(f0, f1 + 1)); q.strokeStyle = U.alpha(c.p[2], 0.8); q.lineWidth = i ? 5 : 1.4; q.stroke();
    });
  }

  // camera flashes in the audience
  function flashes(ctx, gx, c, cam, t) {
    const slot = Math.floor(t * 2.5), age = t * 2.5 - slot, a = Math.max(0, 1 - age * 5);
    if (a <= 0) return;
    for (let j = 0; j < 2; j++) {
      if (hash(slot * 7 + j * 131) > 0.5) continue;
      const head = AUD.heads[Math.floor(hash(slot * 13 + j * 71) * AUD.heads.length)], p = proj(cam, head), r = 2 + 6 * a;
      ctx.strokeStyle = U.alpha(c.dark ? c.ink : c.p[3], a); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p[0] - r, p[1]); ctx.lineTo(p[0] + r, p[1]); ctx.moveTo(p[0], p[1] - r); ctx.lineTo(p[0], p[1] + r); ctx.stroke();
      gx.fillStyle = U.alpha(c.dark ? c.ink : c.p[3], a); gx.beginPath(); gx.arc(p[0], p[1], r * 1.6, 0, Math.PI * 2); gx.fill();
    }
  }

  // bloom: the glowing things, drawn at quarter size, shrunk twice more and laid over the set additively
  function bloom(ctx, c) {
    const dk = c.dark;
    R.g2x.clearRect(0, 0, 120, 75); if (R.blur) R.g2x.filter = "blur(1.5px)"; R.g2x.drawImage(R.glow, 0, 0, 120, 75); if (R.blur) R.g2x.filter = "none";
    R.g3x.clearRect(0, 0, 60, 38); if (R.blur) R.g3x.filter = "blur(1.5px)"; R.g3x.drawImage(R.g2, 0, 0, 60, 38); if (R.blur) R.g3x.filter = "none";
    ctx.save(); ctx.globalCompositeOperation = dk ? "lighter" : "source-over";
    ctx.globalAlpha = dk ? 0.45 : 0.12; ctx.drawImage(R.glow, 0, 0, 960, 600);
    ctx.globalAlpha = dk ? 0.6 : 0.16; ctx.drawImage(R.g2, 0, 0, 960, 600);
    ctx.globalAlpha = dk ? 0.75 : 0.2; ctx.drawImage(R.g3, -10, -10, 980, 620);
    ctx.restore();
  }

  function grain(ctx, c, t) {
    const k = Math.floor(t * 24), ox = (hash(k) * 200) | 0, oy = (hash(k + 0.5) * 200) | 0;
    ctx.save(); ctx.globalAlpha = c.dark ? 0.05 : 0.035;
    for (let y = -oy; y < 600; y += 200) for (let x = -ox; x < 960; x += 200) ctx.drawImage(R.grain, x, y);
    ctx.restore();
  }

  /* ---------------- 3D slabs ---------------- */
  // set the transform that maps the slab's resting rectangle onto its projected front face
  function faceT(ctx, Q, b) {
    const a = Q[0], r = Q[1], l = Q[3];
    ctx.transform((r[0] - a[0]) / b.w, (r[1] - a[1]) / b.w, (l[0] - a[0]) / b.h, (l[1] - a[1]) / b.h, a[0], a[1]);
    ctx.translate(-b.x, -b.y);
  }
  const SIDES = [[4, 5, 1, 0, 0], [3, 2, 6, 7, 1], [4, 0, 3, 7, 2], [1, 5, 6, 2, 2]]; // top, bottom, left, right (wound to face outward)
  const specX = (cam) => vdot(vsub(cam.p, POS0), CAM0.r) * 0.9 - 0.12;
  /* A glass-and-metal slab. o: col (accent), tint (coloured edge light), lit (illuminated face), dim (powered down),
   * halo (glow around it), r (corner radius), glass (no opaque body), draw(ctx, x, y, w, h) for the face's content. */
  function slab(ctx, c, cam, b, o = {}) {
    const Q = b.P.map((p) => proj(cam, p)), dk = c.dark, hi = HI(c), lo = LO(c), col = o.col || c.p[2];
    const lit = o.lit || 0, dim = o.dim || 0, tint = o.tint || 0, r = o.r == null ? 12 : o.r;
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    for (const f of SIDES) {
      const A = Q[f[0]], B = Q[f[1]], C = Q[f[2]], D = Q[f[3]];
      const area = A[0] * B[1] - B[0] * A[1] + B[0] * C[1] - C[0] * B[1] + C[0] * D[1] - D[0] * C[1] + D[0] * A[1] - A[0] * D[1];
      if (area < 2) continue;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(D[0], D[1]); ctx.closePath();
      if (!o.glass) { ctx.fillStyle = dk ? c.panel : c.bg; ctx.fill(); }
      ctx.fillStyle = f[4] === 0 ? U.alpha(hi, dk ? 0.16 : 0.85) : f[4] === 1 ? U.alpha(lo, dk ? 0.6 : 0.2) : U.alpha(lo, dk ? 0.35 : 0.1); ctx.fill();
      if (lit > 0 || tint > 0) { ctx.fillStyle = U.alpha(col, 0.14 + 0.55 * lit + 0.12 * tint); ctx.fill(); }
      if (dim > 0) { ctx.fillStyle = U.alpha(lo, 0.5 * dim); ctx.fill(); }
      ctx.strokeStyle = U.alpha(hi, dk ? 0.12 : 0.6); ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.save(); faceT(ctx, Q, b);
    const x = b.x, y = b.y, w = b.w, h = b.h;
    U.roundRect(ctx, x, y, w, h, r);
    if (!o.glass) {
      if (dk && o.halo > 0.01) { ctx.shadowColor = U.alpha(col, Math.min(1, 0.9 * o.halo)); ctx.shadowBlur = 30 * o.halo * R.px; }
      else if (!dk && o.shadow !== false) { // a soft contact shadow built from a few widening translucent layers (cheaper than shadowBlur)
        ctx.fillStyle = U.alpha(c.ink, 0.045 + 0.03 * (o.halo || 0));
        for (const k of [12, 7, 3]) { U.roundRect(ctx, x - k / 2, y + 3 + k / 2, w + k, h + k * 0.5, r + k / 2); ctx.fill(); }
        U.roundRect(ctx, x, y, w, h, r);
      }
      ctx.fillStyle = dk ? c.bg : c.bg2; ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      if (dk) { g.addColorStop(0, U.alpha(c.panel, 1)); g.addColorStop(0.55, U.alpha(c.panel, 0.6)); g.addColorStop(1, U.alpha(c.panel, 0.25)); }
      else { g.addColorStop(0, c.bg2); g.addColorStop(1, c.bg); }
      ctx.fillStyle = g; ctx.fill();
    } else if (dk && o.halo > 0.01) { ctx.shadowColor = U.alpha(col, 0.9 * o.halo); ctx.shadowBlur = 24 * o.halo * R.px; ctx.strokeStyle = U.alpha(col, 0.6); ctx.lineWidth = 2; ctx.stroke(); ctx.shadowBlur = 0; }
    if (tint > 0) {
      const tg = ctx.createLinearGradient(x, 0, x + w, 0), ta = tint * (dk ? 0.3 : 0.13);
      tg.addColorStop(0, U.alpha(col, ta)); tg.addColorStop(0.5, U.alpha(col, ta * 0.2)); tg.addColorStop(1, U.alpha(col, ta));
      ctx.fillStyle = tg; ctx.fill();
    }
    if (lit > 0) {
      ctx.fillStyle = U.alpha(col, lit); ctx.fill();
      const lg = ctx.createLinearGradient(0, y, 0, y + h);
      lg.addColorStop(0, U.alpha(hi, 0.42 * lit)); lg.addColorStop(0.5, U.alpha(hi, 0)); lg.addColorStop(1, U.alpha(lo, 0.22 * lit));
      ctx.fillStyle = lg; ctx.fill();
    }
    // glass: a sheen on the upper half, and a streak of light that slides as the camera moves
    ctx.save(); ctx.clip();
    const sh = ctx.createLinearGradient(0, y, 0, y + h * 0.5);
    sh.addColorStop(0, U.alpha(hi, dk ? 0.1 : 0.55)); sh.addColorStop(1, U.alpha(hi, 0));
    ctx.fillStyle = sh; ctx.fillRect(x, y, w, h * 0.5);
    const sx = x + w * (0.5 + specX(cam)) + (o.specOff || 0), sk = h * 0.7;
    ctx.fillStyle = U.alpha(hi, dk ? 0.07 : 0.4);
    ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + 46, y); ctx.lineTo(sx + 46 - sk, y + h); ctx.lineTo(sx - sk, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = U.alpha(hi, dk ? 0.05 : 0.3);
    ctx.beginPath(); ctx.moveTo(sx + 56, y); ctx.lineTo(sx + 66, y); ctx.lineTo(sx + 66 - sk, y + h); ctx.lineTo(sx + 56 - sk, y + h); ctx.closePath(); ctx.fill();
    if (dim > 0) { ctx.fillStyle = U.alpha(lo, (dk ? 0.62 : 0.32) * dim); ctx.fillRect(x, y, w, h); }
    ctx.restore();
    // bevel: a bright upper rim and a darker lower one, plus a thin inner light line
    U.roundRect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, Math.max(1, r - 0.75));
    const bv = ctx.createLinearGradient(0, y, 0, y + h);
    bv.addColorStop(0, U.alpha(hi, dk ? 0.75 : 1)); bv.addColorStop(0.45, U.alpha(hi, dk ? 0.12 : 0.5)); bv.addColorStop(1, U.alpha(lo, dk ? 0.7 : 0.28));
    ctx.strokeStyle = bv; ctx.lineWidth = 1.6; ctx.stroke();
    if (o.edge !== false && lit < 0.5) {
      U.roundRect(ctx, x + 4.5, y + 4.5, w - 9, h - 9, Math.max(2, r - 4));
      ctx.strokeStyle = U.alpha(col, (0.28 + 0.5 * tint) * (1 - dim)); ctx.lineWidth = 1.2; ctx.stroke();
    }
    if (o.draw) o.draw(ctx, x, y, w, h);
    ctx.restore();
    ctx.restore();
    return Q;
  }

  // a lettered bead set into a socket
  function bead(ctx, c, x, y, r, col, letter, ink, glow) {
    const dk = c.dark;
    ctx.fillStyle = U.alpha(LO(c), dk ? 0.6 : 0.18); ctx.beginPath(); ctx.arc(x + 0.5, y + 1, r + 3.5, 0, Math.PI * 2); ctx.fill();
    if (dk && glow) { ctx.shadowColor = U.alpha(col, 0.9); ctx.shadowBlur = 14 * R.px; }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, U.alpha(HI(c), 1)); g.addColorStop(0.35, col); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = U.alpha(LO(c), 0.18); ctx.beginPath(); ctx.arc(x, y + r * 0.2, r, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
    U.text(ctx, letter, x, y + 1, `800 ${Math.round(r * 1.05)}px ${U.MONO}`, ink);
  }

  // extruded lettering
  function text3d(ctx, c, s, x, y, font, face, depth) {
    ctx.font = font; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = depth; i >= 1; i--) {
      ctx.fillStyle = c.accent2; ctx.fillText(s, x + i * 0.35, y + i * 0.85);
      ctx.fillStyle = U.alpha(LO(c), 0.3 + (0.35 * i) / depth); ctx.fillText(s, x + i * 0.35, y + i * 0.85);
    }
    if (c.dark) { ctx.shadowColor = U.alpha(c.accent2, 0.6); ctx.shadowBlur = 16 * R.px; }
    ctx.fillStyle = face; ctx.fillText(s, x, y);
    ctx.shadowBlur = 0;
  }
  function goldGrad(ctx, c, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, HI(c)); g.addColorStop(0.35, c.p[4]); g.addColorStop(0.6, c.accent2); g.addColorStop(1, c.p[4]);
    return g;
  }

  // original emblem as a turning metal medal: a laurel, and a DNA helix that straightens into a ladder
  function medal(ctx, c, x, y, r, t) {
    const a = 0.45 * Math.sin(t * 0.7), k = Math.max(0.2, Math.cos(a)), edge = r * 0.2 * Math.sin(a), hi = HI(c), lo = LO(c), gold = c.accent2;
    ctx.save();
    for (const s of [-1, 1]) for (let j = 0; j < 7; j++) {
      const an = Math.PI / 2 + s * (0.38 + j * 0.36);
      const lx = x + Math.cos(an) * r * 1.16 * k, ly = y + Math.sin(an) * r * 1.16;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(an + Math.PI / 2 + s * 0.45); ctx.scale(1, 1);
      const lg = ctx.createLinearGradient(0, -r * 0.07, 0, r * 0.07); lg.addColorStop(0, hi); lg.addColorStop(0.4, c.p[4]); lg.addColorStop(1, gold);
      ctx.fillStyle = U.alpha(lo, 0.4); ctx.beginPath(); ctx.ellipse(1, 1.5, r * 0.18, r * 0.075, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.18, r * 0.075, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // the coin's milled edge, then its face
    for (let i = 6; i >= 1; i--) {
      ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse(x + (edge * i) / 6, y, r * k, r, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = U.alpha(lo, 0.25 + 0.04 * i); ctx.fill();
    }
    ctx.translate(x, y); ctx.scale(k, 1);
    if (c.dark) { ctx.shadowColor = U.alpha(gold, 0.55); ctx.shadowBlur = 18 * R.px; }
    let g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, hi); g.addColorStop(0.22, c.p[4]); g.addColorStop(0.5, gold); g.addColorStop(0.62, c.p[4]); g.addColorStop(0.8, gold); g.addColorStop(1, c.p[4]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.05, 0, 0, r);
    g.addColorStop(0, U.alpha(hi, 0.4)); g.addColorStop(0.6, U.alpha(hi, 0)); g.addColorStop(1, U.alpha(lo, 0.35));
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.05);
    ctx.strokeStyle = U.alpha(lo, 0.45); ctx.beginPath(); ctx.arc(0.6, 0.9, r * 0.84, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = U.alpha(hi, 0.7); ctx.beginPath(); ctx.arc(-0.4, -0.6, r * 0.84, 0, Math.PI * 2); ctx.stroke();
    const tw = 0.5 + 0.5 * Math.sin(t * 0.9), hh = r * 0.58, A = r * 0.3;
    const sx = (yy, sg) => sg * A * U.lerp(1, Math.sin((yy / r) * 5.5 + t * 2.2), tw);
    for (const [ox, oy, col] of [[0.8, 1.2, U.alpha(lo, 0.5)], [0, 0, U.alpha(hi, 0.95)]]) {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, r * 0.05);
      for (let yy = -hh + r * 0.1; yy <= hh - r * 0.05; yy += r * 0.2) { ctx.beginPath(); ctx.moveTo(sx(yy, 1) + ox, yy + oy); ctx.lineTo(sx(yy, -1) + ox, yy + oy); ctx.stroke(); }
      ctx.lineWidth = Math.max(1.2, r * 0.085); ctx.lineCap = "round";
      for (const sg of [1, -1]) { ctx.beginPath(); for (let j = 0; j <= 16; j++) { const yy = -hh + (2 * hh * j) / 16; if (j) ctx.lineTo(sx(yy, sg) + ox, yy + oy); else ctx.moveTo(sx(yy, sg) + ox, yy + oy); } ctx.stroke(); }
    }
    ctx.lineCap = "butt";
    U.text(ctx, "★", 0, -r * 0.73, `700 ${Math.max(6, Math.round(r * 0.3))}px ${U.SANS}`, hi);
    // a glint sweeping across the metal
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
    const gx0 = ((t * 0.35) % 1.6) * 4 * r - 3 * r;
    g = ctx.createLinearGradient(gx0 - r * 0.3, 0, gx0 + r * 0.3, 0);
    g.addColorStop(0, U.alpha(hi, 0)); g.addColorStop(0.5, U.alpha(hi, 0.45)); g.addColorStop(1, U.alpha(hi, 0));
    ctx.fillStyle = g; ctx.rotate(-0.5); ctx.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
    ctx.restore();
    ctx.restore();
  }

  function drawIntro(ctx, c, t, S, V) {
    const e = U.ease(S.phaseT / 0.8), cam = V.cam;
    ctx.save(); ctx.globalAlpha = e;
    const L = proj(cam, scr(365, 176)), k = L[2] / UI_S;
    medal(ctx, c, L[0], L[1], (72 + 6 * Math.sin(t * 1.6) * (1 - e * 0.5)) * k, t);
    const T = proj(cam, scr(365, 296));
    ctx.save(); ctx.translate(T[0], T[1]); ctx.scale(T[2] / UI_S, T[2] / UI_S);
    text3d(ctx, c, "THE GRANT LADDER", 0, 0, `800 50px ${U.SERIF}`, goldGrad(ctx, c, -24, 24), 7);
    ctx.restore();
    slab(ctx, c, cam, INTRO_PLAQUE, { col: c.accent2, tint: 0.6, r: 18, draw(g) {
      U.text(g, "Fifteen biology questions. One million-dollar research grant.", 365, 362, `600 17px ${U.SANS}`, c.ink);
      U.text(g, "Safe havens at $5,000 and $100,000 · three lifelines · walk away any time", 365, 394, `600 12px ${U.MONO}`, c.dim);
      U.text(g, "Timer: 30 s, then 45 s, then 60 s as the questions get harder", 365, 415, `600 12px ${U.MONO}`, c.dim);
    } });
    const P = proj(cam, scr(365, 476)), p = 0.55 + 0.45 * Math.sin(t * 4);
    ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(P[2] / UI_S, P[2] / UI_S);
    if (c.dark) { ctx.shadowColor = U.alpha(c.accent2, 0.8 * p); ctx.shadowBlur = 14 * R.px; }
    U.text(ctx, "Press Space or click to face question 1", 0, 0, `700 18px ${U.SANS}`, U.alpha(c.accent2, 0.5 + 0.5 * p));
    ctx.restore();
    ctx.restore();
  }

  function drawLogo(ctx, c, t, V) {
    const L = proj(V.cam, scr(58, 58)), k = L[2] / UI_S;
    medal(ctx, c, L[0], L[1], 34 * k, t);
    const T = proj(V.cam, scr(104, 44));
    ctx.save(); ctx.translate(T[0], T[1]); ctx.scale(k, k);
    if (c.dark) { ctx.shadowColor = c.bg; ctx.shadowBlur = 6 * R.px; } U.text(ctx, "THE GRANT", 2, 0, `800 11px ${U.MONO}`, c.ink, "left"); ctx.shadowBlur = 0;
    ctx.translate(64, 26);
    text3d(ctx, c, "LADDER", 0, 0, `800 28px ${U.SERIF}`, goldGrad(ctx, c, -14, 14), 3);
    ctx.restore();
  }

  // the money ladder: a glass tower with a rung of glass for each step and an illuminated lift that climbs it
  function drawLadder(ctx, c, t, S, V) {
    const cam = V.cam, dk = c.dark, x = TOWER.x, w = TOWER.w, intro = S.phase === "intro";
    slab(ctx, c, cam, TOWER, { col: c.p[2], tint: 0.55, r: 18, specOff: -120, shadow: false, draw(g) {
      [x + 7, x + w - 9].forEach((lx) => {
        const lg = g.createLinearGradient(0, 30, 0, 580);
        lg.addColorStop(0, U.alpha(c.p[2], 0)); lg.addColorStop(0.5, U.alpha(c.p[2], dk ? 0.8 : 0.5)); lg.addColorStop(1, U.alpha(c.p[2], 0));
        g.fillStyle = lg; g.fillRect(lx, 30, 2, 550);
      });
      U.text(g, "GRANT LADDER", x + w / 2, 25, `700 12px ${U.MONO}`, c.p[2]);
      U.text(g, "★ safe haven", x + w / 2, 41, `600 10px ${U.MONO}`, c.dim);
    } });
    const cur = intro ? -1 : Math.min(14, S.climb);
    for (let i = 0; i < 15; i++) {
      const yy = ladderY(i), won = S.banked >= LADDER[i], safe = SAFE.includes(i), top = i === 14;
      const col = won ? c.good : top || safe ? c.accent2 : i === S.qi && !intro ? c.ink : c.dim;
      slab(ctx, c, cam, RUNGS[i], { col: won ? c.good : safe || top ? c.accent2 : c.p[2], tint: won ? 0.7 : safe || top ? 0.9 : 0.15, r: 8, shadow: false, edge: won || safe || top, specOff: -60, draw(g) {
        U.text(g, String(i + 1), x + 34, yy, `600 12px ${U.MONO}`, won ? c.good : c.dim, "right");
        if (won) U.text(g, "✓", x + 48, yy, `700 12px ${U.SANS}`, c.good);
        if (safe) U.text(g, "★", x + 64, yy, `700 13px ${U.SANS}`, c.accent2);
        U.text(g, money(LADDER[i]), x + w - 22, yy, `${top ? 800 : 700} ${top ? 17 : 15}px ${U.MONO}`, col, "right");
      } });
    }
    if (cur >= 0) {
      const col = S.phase === "won" ? c.good : c.p[2], pul = 0.5 + 0.5 * Math.sin(t * 4);
      slab(ctx, c, cam, mkBox(x + 6, ladderY(cur) - 17, w - 12, 34, 0.04, UI_D - 0.1), { col, glass: true, lit: 0.22 + 0.1 * pul, halo: 0.7, r: 10, edge: false, draw(g, bx, by, bw, bh) {
        g.strokeStyle = col; g.lineWidth = 2; U.roundRect(g, bx + 1, by + 1, bw - 2, bh - 2, 9); g.stroke();
        U.text(g, "▶", bx - 2 + pul * 2, by + bh / 2, `700 11px ${U.SANS}`, col);
      } });
      const p = proj(cam, scr(x + 4, ladderY(cur)));
      R.gx.fillStyle = U.alpha(col, 0.8); R.gx.beginPath(); R.gx.arc(p[0], p[1], 14, 0, Math.PI * 2); R.gx.fill();
    }
  }

  function drawLifelines(ctx, c, t, S, V) {
    const cam = V.cam, dk = c.dark, lo = LO(c), hi = HI(c);
    slab(ctx, c, cam, CONSOLE, { col: c.p[2], tint: 0.4, r: 16, shadow: false, draw(g) {
      LIFE.forEach((L, k) => U.text(g, L.name, L.x, LIFE_Y + 40, `600 11px ${U.SANS}`, S.used[k] ? c.faint : c.dim));
    } });
    LIFE.forEach((L, k) => {
      const used = S.used[k], hov = S.hoverLife === k && !used, P = PUCKS[k];
      const lift = used ? 0.3 : hov ? 1.35 : 1;
      const B = proj(cam, P.b), Fp = proj(cam, vadd(P.b, vmul(vsub(P.f, P.b), lift)));
      const rB = P.r * B[2], rF = P.r * Fp[2], side = used ? (dk ? c.panel : c.faint) : c.p[2];
      // an edge-lit acrylic puck: stacked rings make its side
      for (let j = 0; j <= 6; j++) {
        const u = j / 6;
        ctx.beginPath(); ctx.arc(U.lerp(B[0], Fp[0], u), U.lerp(B[1], Fp[1], u), U.lerp(rB, rF, u), 0, Math.PI * 2);
        ctx.fillStyle = side; ctx.fill(); ctx.fillStyle = U.alpha(lo, 0.5 - 0.35 * u); ctx.fill();
      }
      const x = Fp[0], y = Fp[1], r = rF, sc = r / LIFE_R;
      if (dk && !used) { ctx.shadowColor = U.alpha(hov ? c.accent : c.p[2], hov ? 1 : 0.75); ctx.shadowBlur = (hov ? 24 : 14) * R.px; }
      const cg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
      cg.addColorStop(0, dk ? c.panel : c.bg2); cg.addColorStop(1, dk ? c.bg : c.bg);
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = used ? c.faint : hov ? c.accent : c.p[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = U.alpha(hi, dk ? 0.18 : 0.7); ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.5, r * 0.45, r * 0.18, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha *= used ? 0.35 : 1;
      ctx.fillStyle = c.ink; ctx.strokeStyle = c.ink;
      if (k === 0) {
        for (let j = 0; j < 4; j++) { ctx.fillStyle = j === 1 || j === 2 ? U.alpha(c.ink, 0.25) : c.ink; U.roundRect(ctx, -13 + (j % 2) * 14, -8 + Math.floor(j / 2) * 10, 12, 6, 3); ctx.fill(); }
        ctx.strokeStyle = c.bad; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1, -10); ctx.lineTo(13, -1); ctx.moveTo(-13, 1); ctx.lineTo(-1, 10); ctx.stroke();
      } else if (k === 1) {
        [9, 16, 6, 11].forEach((hh, j) => { ctx.fillStyle = j === 1 ? c.accent : c.ink; ctx.fillRect(-13 + j * 7, 9 - hh, 5, hh); });
      } else {
        ctx.lineWidth = 1.8; U.roundRect(ctx, -13, -11, 26, 17, 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, 6); ctx.lineTo(-9, 12); ctx.lineTo(1, 6); ctx.stroke();
        for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.arc(j * 6, -2.5, 1.8, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
      if (used) { ctx.strokeStyle = c.bad; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - r * 0.75, y + r * 0.75); ctx.lineTo(x + r * 0.75, y - r * 0.75); ctx.stroke(); }
      bead(ctx, c, x + r * 0.95, y - r * 0.9, 8 * sc, used ? c.faint : c.p[2], L.key.toUpperCase(), used ? c.bg2 : onBead(c), !used);
    });
  }

  function drawWalk(ctx, c, t, S, V) {
    const r = WALK, act = S.phase === "choose", hov = S.hoverWalk && act;
    slab(ctx, c, V.cam, WALKBOX, { col: c.warn, tint: hov || S.walkT > 0 ? 1 : 0.5, alpha: act ? 1 : 0.55, halo: hov ? 0.5 : 0, r: 14, draw(g) {
      U.text(g, "WALK AWAY  ·  W", r.x + r.w / 2, r.y + 20, `700 12px ${U.MONO}`, c.warn);
      U.text(g, `keep ${money(S.banked)}`, r.x + r.w / 2, r.y + 38, `600 13px ${U.SANS}`, c.dim);
    } });
  }

  // the clock: a thick metal dial with a glowing ring that drains
  function drawTimer(ctx, c, t, S, V) {
    const cam = V.cam, dk = c.dark, C = proj(cam, TIMER_W), B = proj(cam, TIMER_B), k = C[2] / UI_S, r = TIMER.r * k;
    const f = S.phase === "ask" ? U.ease(S.phaseT / 1.0) : U.clamp(S.timer / S.timerMax, 0, 1);
    const col = f < 0.2 ? c.bad : f < 0.45 ? c.warn : c.accent, urgent = S.phase === "choose" && S.timer < 5.5;
    for (let j = 0; j <= 6; j++) {
      const u = j / 6; ctx.beginPath(); ctx.arc(U.lerp(B[0], C[0], u), U.lerp(B[1], C[1], u), r, 0, Math.PI * 2);
      ctx.fillStyle = dk ? c.dim : c.faint; ctx.fill(); ctx.fillStyle = U.alpha(LO(c), 0.65 - 0.4 * u); ctx.fill();
    }
    let g = ctx.createLinearGradient(C[0] - r, C[1] - r, C[0] + r, C[1] + r);
    g.addColorStop(0, HI(c)); g.addColorStop(0.45, dk ? c.dim : c.faint); g.addColorStop(1, dk ? c.panel : c.dim);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C[0], C[1], r, 0, Math.PI * 2); ctx.fill();
    g = ctx.createRadialGradient(C[0], C[1] - r * 0.4, r * 0.1, C[0], C[1], r * 0.86);
    g.addColorStop(0, dk ? c.panel : c.bg2); g.addColorStop(1, dk ? c.bg : c.bg);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C[0], C[1], r * 0.86, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = U.alpha(LO(c), dk ? 0.6 : 0.12); ctx.lineWidth = 7 * k; ctx.beginPath(); ctx.arc(C[0], C[1], r - 9 * k, 0, Math.PI * 2); ctx.stroke();
    [ctx, R.gx].forEach((q, i) => {
      if (i && !dk) return;
      q.strokeStyle = col; q.lineCap = "round"; q.lineWidth = (i ? 12 : 6) * k;
      q.beginPath(); q.arc(C[0], C[1], r - 9 * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, f)); q.stroke(); q.lineCap = "butt";
    });
    if (urgent) { ctx.strokeStyle = U.alpha(c.bad, 0.5 + 0.5 * Math.sin(t * 12)); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(C[0], C[1], r + 5 * k, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = U.alpha(HI(c), dk ? 0.12 : 0.6); ctx.beginPath(); ctx.ellipse(C[0] - r * 0.2, C[1] - r * 0.5, r * 0.45, r * 0.16, -0.25, 0, Math.PI * 2); ctx.fill();
    const label = S.phase === "lock" ? "…" : S.phase === "ask" ? String(S.timerMax) : String(Math.max(0, Math.ceil(S.timer)));
    ctx.save(); ctx.translate(C[0], C[1]); ctx.scale(k, k);
    U.text(ctx, label, 0, -3, `800 ${urgent ? 27 : 25}px ${U.MONO}`, urgent ? c.bad : c.ink);
    U.text(ctx, S.phase === "lock" ? "LOCKED" : "SEC", 0, 17, `600 9px ${U.MONO}`, c.dim);
    ctx.restore();
  }

  // Lab Meeting: a glass panel with 3D columns standing out of it
  function drawPoll(ctx, c, t, S, V) {
    const P = S.poll, e = U.ease(P.t / 0.3), b = POLLBOX, x = b.x, y = b.y, h = b.h, cam = V.cam;
    const grow = U.ease((P.t - 0.3) / 1.4), best = P.vals.indexOf(Math.max(...P.vals)), base = y + h - 22;
    ctx.save(); ctx.globalAlpha = e;
    const Q = slab(ctx, c, cam, b, { col: c.p[3], tint: 0.7, r: 14, draw(g) {
      U.text(g, "LAB MEETING POLL", x + 14, y + 16, `700 11px ${U.MONO}`, c.p[3], "left");
      for (let i = 0; i < 4; i++) {
        const bx = x + 26 + i * 56;
        g.fillStyle = U.alpha(LO(c), c.dark ? 0.5 : 0.08); g.fillRect(bx - 3, base - 62, 36, 64);
        U.text(g, LETTERS[i], bx + 15, base + 11, `700 12px ${U.MONO}`, S.removed.has(i) ? c.faint : c.dim);
      }
    } });
    for (let i = 0; i < 4; i++) {
      const bx = x + 26 + i * 56, bh = 58 * (P.vals[i] / 100) * grow, gone = S.removed.has(i);
      if (bh > 1) slab(ctx, c, cam, mkBox(bx, base - bh, 30, bh, 0.14, UI_D - 0.15), { col: gone ? c.faint : i === best && grow > 0.95 ? c.accent : c.p[3], lit: 1, r: 3, edge: false, shadow: false });
    }
    ctx.save(); faceT(ctx, Q, b);
    for (let i = 0; i < 4; i++) {
      const bx = x + 26 + i * 56, bh = 58 * (P.vals[i] / 100) * grow;
      U.text(ctx, `${Math.round(P.vals[i] * grow)}%`, bx + 15, base - bh - 10, `700 12px ${U.MONO}`, S.removed.has(i) ? c.faint : c.ink);
    }
    ctx.restore();
    ctx.restore();
  }

  // Ask your PI: a flickering hologram call
  function drawPI(ctx, c, t, S, V) {
    const P = S.pi, b = PIBOX, x = b.x, y = b.y, w = b.w, h = b.h, dk = c.dark, hc = c.p[3];
    const e = U.ease(P.t / 0.3), boot = U.clamp(P.t / 0.35, 0, 1);
    ctx.save(); ctx.globalAlpha = e * (0.93 + 0.07 * Math.sin(t * 37) * Math.sin(t * 3.1));
    const Q = b.P.map((p) => proj(V.cam, p));
    ctx.save(); faceT(ctx, Q, b);
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(1, 0.08 + 0.92 * boot); ctx.translate(-x - w / 2, -y - h / 2);
    U.roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = U.alpha(dk ? c.bg : c.bg2, dk ? 0.78 : 0.86); ctx.fill();
    let g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, U.alpha(hc, dk ? 0.26 : 0.14)); g.addColorStop(1, U.alpha(hc, 0.05));
    ctx.fillStyle = g; ctx.fill();
    if (dk) { ctx.shadowColor = U.alpha(hc, 0.9); ctx.shadowBlur = 16 * R.px; }
    ctx.strokeStyle = hc; ctx.lineWidth = 1.6; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.save(); ctx.clip();
    ctx.fillStyle = U.alpha(hc, dk ? 0.07 : 0.06);
    for (let yy = y + 1; yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1);
    const sy = y + ((t * 50) % (h + 30)) - 15;
    g = ctx.createLinearGradient(0, sy - 12, 0, sy + 12); g.addColorStop(0, U.alpha(hc, 0)); g.addColorStop(0.5, U.alpha(hc, 0.16)); g.addColorStop(1, U.alpha(hc, 0));
    ctx.fillStyle = g; ctx.fillRect(x, sy - 12, w, 24);
    ctx.restore();
    // HUD corner brackets
    ctx.strokeStyle = U.alpha(hc, 0.9); ctx.lineWidth = 2;
    [[x + 4, y + 4, 1, 1], [x + w - 4, y + 4, -1, 1], [x + 4, y + h - 4, 1, -1], [x + w - 4, y + h - 4, -1, -1]].forEach(([cx, cy, sx, sy2]) => {
      ctx.beginPath(); ctx.moveTo(cx + sx * 12, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy2 * 12); ctx.stroke();
    });
    U.text(ctx, "YOUR PI · LIVE", x + 16, y + 16, `700 11px ${U.MONO}`, hc, "left");
    ctx.fillStyle = U.alpha(c.bad, 0.5 + 0.5 * Math.sin(t * 5)); ctx.beginPath(); ctx.arc(x + w - 18, y + 16, 4, 0, Math.PI * 2); ctx.fill();
    // the PI, rendered as a hologram: a figure in a lab coat with glasses
    const ax = x + 36, ay = y + 46, gl = hash(Math.floor(t * 8)) < 0.08 ? 3 : 0;
    ctx.save(); ctx.translate(gl, 0);
    ctx.strokeStyle = U.alpha(hc, 0.95); ctx.fillStyle = U.alpha(hc, 0.22); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ax - 19, ay + 36); ctx.quadraticCurveTo(ax, ay + 8, ax + 19, ay + 36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - 4, ay + 18); ctx.lineTo(ax, ay + 28); ctx.lineTo(ax + 4, ay + 18); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, ay, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax - 4.5, ay - 1, 3.4, 0, Math.PI * 2); ctx.moveTo(ax + 7.9, ay - 1); ctx.arc(ax + 4.5, ay - 1, 3.4, 0, Math.PI * 2); ctx.moveTo(ax - 1.1, ay - 1); ctx.lineTo(ax + 1.1, ay - 1); ctx.stroke();
    ctx.restore();
    const tx = x + 70, tw = w - 84;
    const shown = P.msg.slice(0, Math.floor(Math.max(0, P.t - 0.35) * 38));
    const lines = wrap(ctx, P.msg, tw, `500 14px ${U.SANS}`);
    let n = shown.length;
    lines.slice(0, 3).forEach((ln, j) => {
      const part = ln.slice(0, Math.max(0, n)); n -= ln.length + 1;
      U.text(ctx, part, tx, y + 40 + j * 19, `500 14px ${U.SANS}`, c.ink, "left");
    });
    if (shown.length >= P.msg.length) {
      const f = U.ease((P.t - 0.35 - P.msg.length / 38) / 0.8) * (P.conf / 100);
      U.text(ctx, `CONFIDENCE ${Math.round(f * 100)}%`, x + 16, y + h - 26, `700 10px ${U.MONO}`, c.dim, "left");
      ctx.fillStyle = U.alpha(c.ink, 0.12); U.roundRect(ctx, x + 16, y + h - 17, w - 32, 6, 3); ctx.fill();
      ctx.fillStyle = P.conf >= 80 ? c.good : P.conf >= 60 ? c.warn : c.bad; U.roundRect(ctx, x + 16, y + h - 17, Math.max(6, (w - 32) * f), 6, 3); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawQuestion(ctx, c, t, S, V) {
    if (!S.q) return;
    const e = S.phase === "ask" ? U.ease(S.phaseT / 0.45) : 1, cam = V.cam;
    ctx.save();
    ctx.globalAlpha = e; ctx.translate(0, (1 - e) * 14);
    slab(ctx, c, cam, QBOX, { col: c.p[2], tint: 1, r: 18, halo: 0.3, draw(g) {
      const F = fit(g, S.q.text, QW - 64, [24, 22, 20, 18], 3, 600);
      const lh = F.sz * 1.28, y0 = QY + QH / 2 - ((F.l.length - 1) * lh) / 2 + 2;
      F.l.forEach((ln, j) => U.text(g, ln, QX + QW / 2, y0 + j * lh, F.f, c.ink));
    } });
    slab(ctx, c, cam, QTAB, { col: c.p[2], lit: 1, r: 12, edge: false, shadow: false, draw(g) {
      U.text(g, `QUESTION ${S.qi + 1} · FOR ${money(LADDER[S.qi])}`, QTAB.x + QTAB.w / 2, QTAB.y + 12.5, `800 11px ${U.MONO}`, onBead(c));
    } });
    slab(ctx, c, cam, QTIER, { col: c.p[2], tint: 0.6, r: 12, edge: false, shadow: false, draw(g) {
      U.text(g, ["INTRO", "COLLEGE", "ADVANCED"][tierIdx(S.qi)], QTIER.x + QTIER.w / 2, QTIER.y + 12.5, `700 10px ${U.MONO}`, c.p[2]);
    } });
    ctx.restore();
  }

  function drawBar(ctx, c, t, S, V, i) {
    if (!S.q) return;
    const b = BARBOX[i], o = S.opts[i];
    let app = 1;
    if (S.phase === "ask") app = U.ease((S.phaseT - 0.3 - i * 0.12) / 0.3);
    if (app <= 0) return;
    const removed = S.removed.has(i), ph = S.phase, revealed = ph === "reveal" || ph === "walked" || ph === "won";
    const isRight = i === S.correct, isSel = i === S.sel;
    let col = c.p[2], lit = 0, tint = 0.3, dim = 0, halo = 0, mark = "";
    if (ph === "choose") {
      if (isSel) { col = c.warn; lit = 0.92; halo = 0.55; } else if (S.hover === i) { tint = 1; halo = 0.3; }
    } else if (ph === "lock") {
      if (isSel) { col = c.warn; const p = 0.5 + 0.5 * Math.sin(t * (6 + 10 * S.phaseT / S.lockDur)); lit = 0.9 + 0.1 * p; halo = 0.55 + 0.45 * p; } else dim = 0.55;
    } else if (revealed) {
      const playerWrong = S.timedOut || S.sel !== S.correct || ph === "walked";
      if (isRight) { col = c.good; const flash = playerWrong && S.phaseT < 2.4 ? (Math.sin(S.phaseT * 16) > 0 ? 1 : 0) : 1; lit = playerWrong ? 0.6 + 0.4 * flash : 1; halo = lit; mark = "✓"; }
      else if (isSel && !S.timedOut && ph !== "walked") { col = c.bad; lit = 1; halo = 0.8; mark = "✕"; }
      else dim = 0.55;
    }
    if (removed) { // Knockout: the panel powers down with a flicker
      const age = t - (V.off[i] < 0 ? t : V.off[i]);
      dim = age < 0.45 ? (Math.sin(age * 70) > 0 ? 1 : 0.3) : 1; lit = 0; halo = 0; tint = 0;
    }
    const on = lit > 0.5, ink = on ? onBead(c) : c.ink;
    ctx.save();
    ctx.globalAlpha = app; ctx.translate((1 - app) * -26, 0);
    slab(ctx, c, V.cam, b, { col, lit, tint, dim, halo, r: 16, draw(g, x, y, w, h) {
      const rr = h / 2;
      bead(g, c, x + rr, y + rr, rr - 11, removed ? c.faint : on ? (c.dark ? c.bg : c.bg2) : c.p[2], LETTERS[i], removed ? c.bg2 : on ? col : onBead(c), !removed && !on);
      if (removed) U.text(g, "knocked out", x + h + 2, y + rr, `600 14px ${U.MONO}`, c.faint, "left");
      else {
        const F = fit(g, o.text, w - h - 30, [20, 19, 18, 17, 16], 2, 600);
        const lh = F.sz * 1.15, y0 = y + rr - ((F.l.length - 1) * lh) / 2 + 1;
        F.l.forEach((ln, j) => U.text(g, ln, x + h + 2, y0 + j * lh, F.f, ink, "left"));
      }
      if (mark) U.text(g, mark, x + w - 26, y + rr, `800 22px ${U.SANS}`, ink);
    } });
    ctx.restore();
  }

  // the host's desk along the bottom, with a physical LOCK IN button standing out of it
  function drawFooter(ctx, c, t, S, V) {
    const f = FOOT, ph = S.phase, walk = ph === "choose" && S.walkT > 0;
    slab(ctx, c, V.cam, FOOTBOX, { col: walk ? c.warn : c.p[3], tint: walk ? (S.hoverWalk ? 1 : 0.75) : 0.25, halo: walk ? 0.4 : 0, r: 18, draw(g) {
      if (walk) {
        U.text(g, `Walk away with ${money(S.banked)}?`, f.x + f.w / 2, f.y + 30, `800 20px ${U.SANS}`, c.warn);
        U.text(g, "Press W again or click here to take the money. Pick an answer to stay in.", f.x + f.w / 2, f.y + 56, `600 12px ${U.SANS}`, c.dim);
        g.fillStyle = c.warn; g.fillRect(f.x + 20, f.y + f.h - 12, (f.w - 40) * (S.walkT / 3.5), 3);
        return;
      }
      if (ph === "choose" || ph === "ask") {
        const first = S.qi === 0, a = first ? 0.75 + 0.25 * Math.sin(t * 3) : 1, hc = first ? U.alpha(c.ink, a) : c.dim;
        U.text(g, "Pick: 1–4 or A–D (or click)  ·  Lock in: Space or click again", f.x + 18, f.y + 26, `600 12px ${U.MONO}`, hc, "left");
        U.text(g, "Lifelines: Q Knockout · X Lab Meeting · Z Ask your PI", f.x + 18, f.y + 47, `600 12px ${U.MONO}`, hc, "left");
        U.text(g, "W walks away with what you've banked", f.x + 18, f.y + 68, `600 12px ${U.MONO}`, c.faint, "left");
        return;
      }
      if (ph === "lock") {
        const dots = ".".repeat(1 + (Math.floor(S.phaseT * 4) % 3));
        U.text(g, `${LETTERS[S.sel]} is locked in${dots}`, f.x + f.w / 2, f.y + 34, `800 22px ${U.SANS}`, c.warn);
        U.text(g, `Playing for ${money(LADDER[S.qi])}`, f.x + f.w / 2, f.y + 62, `600 13px ${U.MONO}`, c.dim);
        return;
      }
      if (ph === "reveal" || ph === "walked" || ph === "won") {
        const ok = ph === "won" || (ph === "reveal" && !S.timedOut && S.sel === S.correct);
        const head = ph === "won" ? `Correct! ${money(1000000)} research grant!`
          : ph === "walked" ? `You walk away with ${money(S.banked)}. The answer was ${LETTERS[S.correct]}.`
          : ok ? `Correct! ${money(S.banked)} banked${SAFE.includes(S.qi) ? " · safe haven reached" : ""}`
          : S.timedOut ? `Time's up! The answer was ${LETTERS[S.correct]}.` : `Not quite. The answer was ${LETTERS[S.correct]}.`;
        U.text(g, head, f.x + 18, f.y + 22, `800 17px ${U.SANS}`, ok ? c.good : ph === "walked" ? c.warn : c.bad, "left");
        const L = wrap(g, S.q.why, f.w - (ok && ph === "reveal" ? 190 : 40), `500 13px ${U.SANS}`);
        L.slice(0, 3).forEach((ln, j) => U.text(g, ln, f.x + 18, f.y + 46 + j * 17, `500 13px ${U.SANS}`, c.ink, "left"));
        if (ok && ph === "reveal" && S.phaseT > 0.8) {
          const p = 0.55 + 0.45 * Math.sin(t * 4);
          U.text(g, "Space / click ▸", f.x + f.w - 18, f.y + 64, `700 12px ${U.MONO}`, U.alpha(c.accent2, p), "right");
          U.text(g, "next question", f.x + f.w - 18, f.y + 80, `600 11px ${U.MONO}`, c.faint, "right");
        }
      }
    } });
    if (S.sel >= 0 && ph === "choose" && !walk) {
      const r = LOCKBTN, p = 0.5 + 0.5 * Math.sin(t * 5);
      slab(ctx, c, V.cam, LOCKBOX, { col: c.warn, lit: S.hoverLock ? 1 : 0.8 + 0.2 * p, halo: S.hoverLock ? 1 : 0.4 + 0.3 * p, r: 14, edge: false, draw(g) {
        U.text(g, "LOCK IN", r.x + r.w / 2, r.y + 22, `800 17px ${U.MONO}`, onBead(c));
        U.text(g, `${LETTERS[S.sel]} · Space`, r.x + r.w / 2, r.y + 41, `600 11px ${U.MONO}`, onBead(c));
      } });
    }
  }

  /* ---------------- attract-mode preview for the cabinet: the same studio in miniature ---------------- */
  function preview(ctx, t, w, h, c) {
    const s = w / 960, dk = c.dark, cam = lookAt(vadd(POS0, vmul(CAM0.r, 0.55 * Math.sin(t * 0.5))), PIV0);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    ctx.scale(s, s); ctx.translate(0, -12);
    // the curved wall: a translucent shell with a double helix running along it
    const top = [], bot = [];
    for (let k = 0; k <= WN; k += 4) { top.push(proj(cam, wallPt(k, WALL_Y1))); bot.push(proj(cam, wallPt(k, WALL_Y0))); }
    poly(ctx, top.concat(bot.slice().reverse()), true); ctx.fillStyle = U.alpha(c.p[2], dk ? 0.12 : 0.08); ctx.fill();
    ctx.lineWidth = 7;
    [[1, c.p[3]], [-1, c.p[5]]].forEach(([sg, col]) => {
      ctx.strokeStyle = U.alpha(col, 0.8); ctx.beginPath();
      for (let j = 0; j <= 60; j++) { const a = -1.3 + (2.6 * j) / 60, y = 4.6 + sg * 1.6 * Math.sin(a * 7 + t * 1.5), p = proj(cam, [WALL_R * Math.sin(a), y, STAGE_Z + WALL_R * Math.cos(a)]); if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
    });
    // floor rings and the platform rim
    [5, 7.4, PLAT_R].forEach((r, i) => { poly(ctx, arcPts(cam, r, i === 2 ? PLAT_H : 0, 0, Math.PI * 2, 40), true); ctx.strokeStyle = U.alpha(i === 2 ? c.accent2 : c.p[2], 0.6); ctx.lineWidth = i === 2 ? 8 : 4; ctx.stroke(); });
    // sweeping beams
    ctx.save(); if (dk) ctx.globalCompositeOperation = "lighter";
    HEADS.forEach((H, k) => {
      if (k % 2) return;
      const L = proj(cam, H), tx = H[0] * 0.4 + 2.5 * Math.sin(t * 0.8 + k), a = proj(cam, [tx - 1.2, 0, STAGE_Z]), b = proj(cam, [tx + 1.2, 0, STAGE_Z]);
      const gr = ctx.createLinearGradient(L[0], L[1], a[0], a[1]); gr.addColorStop(0, U.alpha(k % 4 ? c.p[2] : c.p[3], 0.3)); gr.addColorStop(1, U.alpha(c.p[2], 0.03));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    // the panels: question, four answers (one locks amber, then turns green) and the ladder tower
    const cyc = (t % 3) / 3, pick = Math.floor(t / 3) % 4, step = Math.floor(t * 1.2) % 15;
    slab(ctx, c, cam, QBOX, { col: c.p[2], tint: 1, r: 18, shadow: false, draw(g) { g.fillStyle = U.alpha(c.ink, 0.55); g.fillRect(QX + 120, QY + 36, QW - 240, 10); g.fillRect(QX + 200, QY + 56, QW - 400, 10); } });
    for (let i = 0; i < 4; i++) {
      const sel = i === pick && cyc > 0.35, col = sel ? (cyc > 0.7 ? c.good : c.warn) : c.p[2];
      slab(ctx, c, cam, BARBOX[i], { col, lit: sel ? 1 : 0, tint: 0.3, r: 16, shadow: false, edge: !sel, draw(g, x, y, ww, hh) {
        g.fillStyle = sel ? (dk ? c.bg : c.bg2) : c.p[2]; g.beginPath(); g.arc(x + hh / 2, y + hh / 2, hh / 2 - 11, 0, Math.PI * 2); g.fill();
        g.fillStyle = U.alpha(sel ? onBead(c) : c.ink, 0.6); g.fillRect(x + hh + 4, y + hh / 2 - 5, 150, 10);
      } });
    }
    slab(ctx, c, cam, TOWER, { col: c.p[2], tint: 0.55, r: 18, shadow: false });
    for (let i = 0; i < 15; i++) {
      const col = i < step ? c.good : i === step ? c.p[2] : SAFE.includes(i) || i === 14 ? c.accent2 : c.dim;
      slab(ctx, c, cam, RUNGS[i], { col, lit: i === step ? 0.8 : 0, tint: 0.4, r: 8, shadow: false, edge: false, draw(g, x, y, ww, hh) { g.fillStyle = col; g.fillRect(x + ww - 90, y + hh / 2 - 4, 70, 8); } });
    }
    ctx.restore();
    medal(ctx, c, 232, 24, 14, t);
  }

  BA.register({
    id: "quizshow", title: "The Grant Ladder", hue: "#b18cff",
    tagline: "Answer fifteen biology questions to climb to a million-dollar research grant.",
    kicker: "Biology trivia · quiz show",
    controls: [
      ["1 2 3 4", "pick answer A, B, C or D"], ["A B C D", "same"], ["Space", "lock in your answer"],
      ["Q", "Knockout: remove two wrong answers"], ["X", "Lab Meeting: poll your colleagues"], ["Z", "Ask your PI for a hint"],
      ["W", "walk away with your money (press twice)"], ["Click", "pick an answer, click it again to lock in"], ["P", "pause"],
    ],
    howto: `<p>Answer fifteen multiple-choice biology questions to climb the <b>grant ladder</b> from $500 to a <b>$1,000,000</b> research grant. Questions get harder every five rungs, and the clock gets longer: 30, then 45, then 60 seconds.</p>
      <p>Pick an answer, then <b>lock it in</b>. A wrong answer or running out of time ends the show, and you keep only the last <b>safe haven</b> you passed ($5,000 or $100,000). Before you lock in, you can <b>walk away</b> with everything you have banked.</p>
      <p>Three lifelines, once each: <b>Knockout</b> removes two wrong answers, <b>Lab Meeting</b> polls your colleagues, and <b>Ask your PI</b> gives a hint with a stated confidence. Colleagues and PIs are less reliable on hard questions.</p>`,
    biology: `<p><b>Textbook biology, every question.</b> The bank holds over two hundred questions on cells, molecular biology and genetics, biochemistry, evolution, ecology, physiology, microbiology, immunology, neuroscience, development, plants and landmark discoveries. Each comes with a one-line explanation, so a wrong answer still teaches you something.</p>
      <p><b>Three tiers.</b> Rungs 1 to 5 draw introductory questions, 6 to 10 first-year college material, and 11 to 15 upper-level coursework. Questions are drawn at random and the options shuffled, so every run is different.</p>
      <p><b>Real grants are peer reviewed.</b> Funding agencies award research grants after other scientists read and score a written proposal on its importance, approach and feasibility. Many proposals are not funded on the first try and are revised and resubmitted.</p>
      <p><b>Crowds and mentors.</b> Pooling many independent guesses often beats a single guess, which is why the Lab Meeting poll usually points the right way on easy questions. When few people really know the answer, a crowd or a confident mentor can still be wrong.</p>
      <p><b>Simplified here:</b> the dollar amounts are made up. Real awards pay for salaries, supplies and equipment over several years, and nobody wins a grant with trivia.</p>`,
    preview,
    create,
    bank: BANK,
  });
})();
