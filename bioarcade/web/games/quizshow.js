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

  /* ---------------- layout (960 x 600) ---------------- */
  const QX = 30, QY = 252, QW = 670, QH = 96;
  const BAR = (i) => ({ x: 30 + (i % 2) * 345, y: 364 + Math.floor(i / 2) * 64, w: 325, h: 54 });
  const LIFE = [
    { key: "q", name: "Knockout", x: 300 },
    { key: "x", name: "Lab Meeting", x: 385 },
    { key: "z", name: "Ask your PI", x: 470 },
  ];
  const LIFE_Y = 58, LIFE_R = 26;
  const WALK = { x: 548, y: 36, w: 152, h: 46 };
  const TIMER = { x: 365, y: 174, r: 40 };
  const FOOT = { x: 30, y: 498, w: 670, h: 90 };
  const LOCKBTN = { x: 556, y: 515, w: 132, h: 56 };
  const inRect = (m, r) => m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;
  const ladderY = (i) => 560 - i * 35.2;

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

  function create(api) {
    const decks = { easy: U.shuffle(EASY.slice()), medium: U.shuffle(MEDIUM.slice()), hard: U.shuffle(HARD.slice()) };
    const S = {
      qi: 0, phase: "intro", phaseT: 0, q: null, opts: [], correct: 0, sel: -1, removed: new Set(),
      timer: 30, timerMax: 30, lastSec: 99, timedOut: false, used: [false, false, false], poll: null, pi: null,
      banked: 0, rights: 0, walkT: 0, lockDur: 2, nextTick: 0, done: false, confetti: 0,
      climb: 0, fx: 365, fy: 420, focusW: 0, hover: -1, hoverLife: -1, hoverWalk: false, hoverLock: false, motes: [],
    };
    for (let i = 0; i < 48; i++) S.motes.push({ x: U.rnd(0, 720), y: U.rnd(0, 600), v: U.rnd(6, 22), ph: U.rnd(0, 6.28), s: U.rnd(0.8, 2.2), k: U.rint(0, 6) });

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
      api.sfx("blip");
      hud();
    }

    function select(i, byMouse) {
      if (S.phase !== "choose" || S.removed.has(i)) return;
      if (byMouse && S.sel === i) { lock(); return; }
      if (S.sel !== i) api.sfx("blip");
      S.sel = i;
    }

    function lock() {
      if (S.phase !== "choose" || S.sel < 0) return;
      S.phase = "lock"; S.phaseT = 0; S.walkT = 0;
      S.lockDur = 1.4 + S.qi * 0.11; // the suspense grows with the stakes
      S.nextTick = 0.25;
      api.sfx("hit");
    }

    function barCenter(i) { const b = BAR(i); return [b.x + b.w / 2, b.y + b.h / 2]; }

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
        if (SAFE.includes(S.qi)) { api.sfx("level"); api.toast(`Safe haven: ${money(S.banked)} is guaranteed`, "good"); S.confetti = 0.8; }
        else api.sfx("good");
        hud();
        return;
      }
      // wrong or out of time: leave with the last safe haven
      const final = safeAmount();
      S.done = true;
      api.setScore(final);
      api.sfx("bad"); api.shake();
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
      api.sfx("level"); api.sfx("power");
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
      api.sfx("pop");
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
      api.sfx("power");
      const ti = tierIdx(S.qi), c = api.c;
      const avail = [0, 1, 2, 3].filter((i) => !S.removed.has(i));
      const wrongs = avail.filter((i) => i !== S.correct);
      const L = LIFE[k];
      api.ring(L.x, LIFE_Y, c.p[2], 46);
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
      _S: S, // for tests
      update(dt, input) {
        const m = input.mouse;
        S.phaseT += dt;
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
          if (sec !== S.lastSec) { S.lastSec = sec; if (sec <= 5 && sec > 0) api.sfx("tick"); }
          if (S.timer <= 0) { S.timer = 0; S.timedOut = true; api.toast("Time's up!", "bad"); reveal(); return; }
          for (let i = 0; i < 4; i++) if (input.anyHit(String(i + 1), "abcd"[i])) select(i, false);
          if (input.hit(" ")) lock();
          LIFE.forEach((L, k) => { if (input.hit(L.key)) useLife(k); });
          if (input.hit("w")) walkPress();
          if (S.phase !== "choose") return;
          // mouse
          for (let i = 0; i < 4; i++) if (!S.removed.has(i) && inRect(m, BAR(i))) S.hover = i;
          LIFE.forEach((L, k) => { if (!S.used[k] && U.dist(m.x, m.y, L.x, LIFE_Y) < LIFE_R + 4) S.hoverLife = k; });
          S.hoverWalk = inRect(m, WALK) || (S.walkT > 0 && inRect(m, FOOT));
          S.hoverLock = S.sel >= 0 && S.walkT <= 0 && inRect(m, LOCKBTN);
          if (m.clicked) {
            if (S.walkT > 0 && inRect(m, FOOT)) walkAway();
            else if (S.hover >= 0) select(S.hover, true);
            else if (S.hoverLife >= 0) useLife(S.hoverLife);
            else if (inRect(m, WALK)) walkPress();
            else if (S.hoverLock) lock();
          }
          return;
        }
        if (S.phase === "lock") {
          if (S.phaseT >= S.nextTick) { // rising, quickening ticks
            api.sfx(S.phaseT > S.lockDur * 0.72 ? "blip" : "tick");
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
        drawStage(ctx, c, t, S);
        drawLadder(ctx, c, t, S);
        if (S.phase === "intro") { drawIntro(ctx, c, t, S); return; }
        drawLogo(ctx, c, 60, 58, 36, t);
        U.text(ctx, "THE GRANT", 106, 44, `700 11px ${U.MONO}`, c.dim, "left");
        U.text(ctx, "LADDER", 104, 70, `800 27px ${U.SERIF}`, c.ink, "left");
        drawLifelines(ctx, c, t, S);
        drawWalk(ctx, c, t, S);
        drawTimer(ctx, c, t, S);
        if (S.poll) drawPoll(ctx, c, t, S);
        if (S.pi) drawPI(ctx, c, t, S);
        drawQuestion(ctx, c, t, S);
        for (let i = 0; i < 4; i++) drawBar(ctx, c, t, S, i);
        drawFooter(ctx, c, t, S);
      },
    };
  }

  /* ---------------- drawing ---------------- */
  function drawStage(ctx, c, t, S) {
    const g = ctx.createLinearGradient(0, 0, 0, 600);
    g.addColorStop(0, c.bg); g.addColorStop(1, c.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
    // back wall: soft columns of light
    for (let k = 0; k < 10; k++) {
      ctx.fillStyle = U.alpha(c.p[2], (c.dark ? 0.05 : 0.04) + 0.025 * Math.sin(t * 1.1 + k * 0.9));
      ctx.fillRect(18 + k * 72, 0, 4, 470);
    }
    // sweeping spotlights
    const cols = [c.p[2], c.accent, c.p[5], c.p[3]], ox = [-30, 190, 540, 760];
    ctx.save();
    if (c.dark) ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const x0 = ox[i], y0 = -40, L = 800;
      let a = Math.sin(t * 0.55 + i * 1.9) * 0.36 + (365 - x0) / 1500;
      if (S.focusW > 0.001) a = U.lerp(a, Math.atan2(S.fx - x0, S.fy - y0), S.focusW);
      const sp = 0.075 + 0.02 * Math.sin(t * 1.3 + i);
      const gr = ctx.createLinearGradient(x0, y0, x0 + Math.sin(a) * L, y0 + Math.cos(a) * L);
      gr.addColorStop(0, U.alpha(cols[i], c.dark ? 0.2 : 0.1)); gr.addColorStop(1, U.alpha(cols[i], 0));
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + Math.sin(a - sp) * L, y0 + Math.cos(a - sp) * L);
      ctx.lineTo(x0 + Math.sin(a + sp) * L, y0 + Math.cos(a + sp) * L);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // glowing circular stage floor
    ctx.save();
    ctx.translate(365, 566); ctx.scale(1, 0.17);
    const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, 360);
    rg.addColorStop(0, U.alpha(c.p[2], c.dark ? 0.4 : 0.2)); rg.addColorStop(1, U.alpha(c.p[2], 0));
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 360, 0, Math.PI * 2); ctx.fill();
    for (let k = 1; k <= 3; k++) {
      ctx.strokeStyle = U.alpha(k === 2 ? c.accent2 : c.p[2], c.dark ? 0.5 : 0.35); ctx.lineWidth = 3;
      ctx.setLineDash([22, 14]); ctx.lineDashOffset = t * 24 * (k % 2 ? 1 : -1);
      ctx.beginPath(); ctx.arc(0, 0, 95 * k, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    // shimmering motes
    for (const p of S.motes) {
      const a = (0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.4 + p.ph))) * (c.dark ? 1 : 0.55);
      ctx.fillStyle = U.alpha(c.p[p.k], a);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    }
  }

  // original emblem: a gold medal in a laurel, with a DNA helix that straightens into a ladder
  function drawLogo(ctx, c, x, y, r, t) {
    ctx.save();
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
      const a = Math.PI / 2 + s * (0.38 + k * 0.36);
      const lx = x + Math.cos(a) * r * 1.14, ly = y + Math.sin(a) * r * 1.14;
      ctx.fillStyle = U.alpha(c.accent2, 0.55 + 0.05 * k);
      ctx.beginPath(); ctx.ellipse(lx, ly, r * 0.17, r * 0.07, a + Math.PI / 2 + s * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    const rg = ctx.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
    rg.addColorStop(0, U.alpha(c.accent2, c.dark ? 0.32 : 0.22)); rg.addColorStop(1, U.alpha(c.accent2, 0.06));
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.accent2; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.stroke();
    ctx.strokeStyle = U.alpha(c.accent2, 0.45); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r * 0.84, 0, Math.PI * 2); ctx.stroke();
    const twist = 0.5 + 0.5 * Math.sin(t * 0.9), h = r * 0.6, A = r * 0.3;
    const sx = (yy, sg) => x + sg * A * U.lerp(1, Math.sin((yy / r) * 5.5 + t * 2.2), twist);
    ctx.strokeStyle = U.alpha(c.ink, 0.75); ctx.lineWidth = Math.max(1, r * 0.05);
    for (let yy = -h + r * 0.1; yy <= h - r * 0.05; yy += r * 0.2) {
      ctx.beginPath(); ctx.moveTo(sx(yy, 1), y + yy); ctx.lineTo(sx(yy, -1), y + yy); ctx.stroke();
    }
    [[1, c.p[2]], [-1, c.accent]].forEach(([sg, col]) => {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.lineCap = "round";
      ctx.beginPath();
      for (let k = 0; k <= 16; k++) { const yy = -h + (2 * h * k) / 16; if (k) ctx.lineTo(sx(yy, sg), y + yy); else ctx.moveTo(sx(yy, sg), y + yy); }
      ctx.stroke();
    });
    U.text(ctx, "★", x, y - r * 0.73, `700 ${Math.round(r * 0.3)}px ${U.SANS}`, c.accent2);
    ctx.restore();
  }

  function drawIntro(ctx, c, t, S) {
    const e = U.ease(S.phaseT / 0.8);
    ctx.save(); ctx.globalAlpha = e;
    drawLogo(ctx, c, 365, 190, 70 + 8 * Math.sin(t * 1.6) * (1 - e * 0.5), t);
    U.text(ctx, "THE GRANT LADDER", 365, 312, `800 46px ${U.SERIF}`, c.ink);
    U.text(ctx, "Fifteen biology questions. One million-dollar research grant.", 365, 352, `500 16px ${U.SANS}`, c.dim);
    U.text(ctx, "Safe havens at $5,000 and $100,000 · three lifelines · walk away any time", 365, 392, `600 12px ${U.MONO}`, c.faint);
    U.text(ctx, "Timer: 30 s, then 45 s, then 60 s as the questions get harder", 365, 414, `600 12px ${U.MONO}`, c.faint);
    const p = 0.55 + 0.45 * Math.sin(t * 4);
    U.text(ctx, "Press Space or click to face question 1", 365, 470, `700 16px ${U.SANS}`, U.alpha(c.accent2, p));
    ctx.restore();
  }

  function drawLadder(ctx, c, t, S) {
    const x = 724, w = 222;
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.72 : 0.86); U.roundRect(ctx, x, 10, w, 580, 16); ctx.fill();
    ctx.strokeStyle = U.alpha(c.p[2], 0.45); ctx.lineWidth = 1.5; ctx.stroke();
    U.text(ctx, "GRANT LADDER", x + w / 2, 24, `700 12px ${U.MONO}`, c.p[2]);
    U.text(ctx, "★ safe haven", x + w / 2, 40, `600 10px ${U.MONO}`, c.faint);
    // rails of the ladder
    ctx.strokeStyle = U.alpha(c.p[2], 0.22); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 14, 52); ctx.lineTo(x + 14, 578); ctx.moveTo(x + w - 10, 52); ctx.lineTo(x + w - 10, 578); ctx.stroke();
    if (S.phase !== "intro") {
      const cy = ladderY(Math.min(14, S.climb)), pul = 0.5 + 0.5 * Math.sin(t * 4);
      const col = S.phase === "won" ? c.good : c.p[2];
      ctx.fillStyle = U.alpha(col, 0.24 + 0.12 * pul); U.roundRect(ctx, x + 8, cy - 14, w - 14, 28, 10); ctx.fill();
      ctx.strokeStyle = U.alpha(col, 0.8); ctx.lineWidth = 1.5; ctx.stroke();
      U.text(ctx, "▶", x + 4 + pul * 2, cy, `700 11px ${U.SANS}`, col);
    }
    for (let i = 0; i < 15; i++) {
      const yy = ladderY(i), won = S.banked >= LADDER[i], safe = SAFE.includes(i), top = i === 14;
      const col = won ? c.good : top || safe ? c.accent2 : i === S.qi && S.phase !== "intro" ? c.ink : c.dim;
      U.text(ctx, String(i + 1), x + 34, yy, `600 12px ${U.MONO}`, won ? c.good : c.faint, "right");
      if (won) U.text(ctx, "✓", x + 48, yy, `700 12px ${U.SANS}`, c.good);
      if (safe) U.text(ctx, "★", x + 64, yy, `700 13px ${U.SANS}`, c.accent2);
      U.text(ctx, money(LADDER[i]), x + w - 22, yy, `${top ? 800 : 700} ${top ? 17 : 15}px ${U.MONO}`, col, "right");
    }
  }

  function drawLifelines(ctx, c, t, S) {
    LIFE.forEach((L, k) => {
      const used = S.used[k], hov = S.hoverLife === k, x = L.x, y = LIFE_Y;
      ctx.save(); ctx.globalAlpha = used ? 0.35 : 1;
      ctx.fillStyle = U.alpha(c.p[2], hov ? 0.3 : 0.14); ctx.beginPath(); ctx.arc(x, y, LIFE_R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hov ? c.accent : c.p[2]; ctx.lineWidth = hov ? 2.5 : 1.5; ctx.stroke();
      ctx.fillStyle = c.ink; ctx.strokeStyle = c.ink;
      if (k === 0) { // four mini answers, two crossed out
        for (let j = 0; j < 4; j++) {
          const bx = x - 13 + (j % 2) * 14, by = y - 8 + Math.floor(j / 2) * 10;
          ctx.fillStyle = j === 1 || j === 2 ? U.alpha(c.ink, 0.25) : c.ink; U.roundRect(ctx, bx, by, 12, 6, 3); ctx.fill();
        }
        ctx.strokeStyle = c.bad; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 1, y - 10); ctx.lineTo(x + 13, y - 1); ctx.moveTo(x - 13, y + 1); ctx.lineTo(x - 1, y + 10); ctx.stroke();
      } else if (k === 1) { // bar chart
        [9, 16, 6, 11].forEach((hh, j) => { ctx.fillStyle = j === 1 ? c.accent : c.ink; ctx.fillRect(x - 13 + j * 7, y + 9 - hh, 5, hh); });
      } else { // speech bubble
        ctx.lineWidth = 1.8; U.roundRect(ctx, x - 13, y - 11, 26, 17, 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 5, y + 6); ctx.lineTo(x - 9, y + 12); ctx.lineTo(x + 1, y + 6); ctx.stroke();
        for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.arc(x + j * 6, y - 2.5, 1.8, 0, Math.PI * 2); ctx.fill(); }
      }
      if (used) { ctx.strokeStyle = c.bad; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18, y + 18); ctx.lineTo(x + 18, y - 18); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = used ? c.line : c.p[2]; ctx.beginPath(); ctx.arc(x + 21, y - 20, 9, 0, Math.PI * 2); ctx.fill();
      U.text(ctx, L.key.toUpperCase(), x + 21, y - 19.5, `700 10px ${U.MONO}`, used ? c.faint : onBead(c));
      U.text(ctx, L.name, x, y + 40, `600 11px ${U.SANS}`, used ? c.faint : c.dim);
    });
  }

  function drawWalk(ctx, c, t, S) {
    const r = WALK, act = S.phase === "choose", hov = S.hoverWalk && act;
    ctx.save(); ctx.globalAlpha = act ? 1 : 0.45;
    ctx.fillStyle = U.alpha(c.warn, hov || S.walkT > 0 ? 0.24 : 0.1); U.roundRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = U.alpha(c.warn, hov ? 1 : 0.6); ctx.lineWidth = 1.5; ctx.stroke();
    U.text(ctx, "WALK AWAY  ·  W", r.x + r.w / 2, r.y + 16, `700 12px ${U.MONO}`, c.warn);
    U.text(ctx, `keep ${money(S.banked)}`, r.x + r.w / 2, r.y + 33, `600 12px ${U.SANS}`, c.dim);
    ctx.restore();
  }

  function drawTimer(ctx, c, t, S) {
    const { x, y, r } = TIMER;
    const f = S.phase === "ask" ? U.ease(S.phaseT / 1.0) : U.clamp(S.timer / S.timerMax, 0, 1);
    const col = f < 0.2 ? c.bad : f < 0.45 ? c.warn : c.accent;
    const urgent = S.phase === "choose" && S.timer < 5.5;
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.75 : 0.9); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.line; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r - 6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, f)); ctx.stroke();
    ctx.lineCap = "butt";
    if (urgent) { ctx.strokeStyle = U.alpha(c.bad, 0.5 + 0.5 * Math.sin(t * 12)); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke(); }
    const label = S.phase === "lock" ? "…" : S.phase === "ask" ? String(S.timerMax) : String(Math.max(0, Math.ceil(S.timer)));
    U.text(ctx, label, x, y - 2, `800 ${urgent ? 26 : 24}px ${U.MONO}`, urgent ? c.bad : c.ink);
    U.text(ctx, S.phase === "lock" ? "LOCKED" : "SEC", x, y + 18, `600 9px ${U.MONO}`, c.faint);
  }

  function drawPoll(ctx, c, t, S) {
    const P = S.poll, x = 30, y = 108, w = 250, h = 128;
    const e = U.ease(P.t / 0.3);
    ctx.save(); ctx.globalAlpha = e;
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.82 : 0.92); U.roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = U.alpha(c.p[3], 0.7); ctx.lineWidth = 1.5; ctx.stroke();
    U.text(ctx, "LAB MEETING POLL", x + 14, y + 16, `700 11px ${U.MONO}`, c.p[3], "left");
    const grow = U.ease((P.t - 0.3) / 1.4), best = P.vals.indexOf(Math.max(...P.vals));
    for (let i = 0; i < 4; i++) {
      const bx = x + 26 + i * 56, base = y + h - 22, bh = 74 * (P.vals[i] / 100) * grow;
      const gone = S.removed.has(i);
      ctx.fillStyle = U.alpha(c.ink, 0.07); ctx.fillRect(bx, base - 74, 30, 74);
      ctx.fillStyle = gone ? c.line : i === best && grow > 0.95 ? c.accent : c.p[3];
      ctx.fillRect(bx, base - bh, 30, bh);
      U.text(ctx, `${Math.round(P.vals[i] * grow)}%`, bx + 15, base - bh - 8, `700 11px ${U.MONO}`, gone ? c.faint : c.ink);
      U.text(ctx, LETTERS[i], bx + 15, base + 11, `700 12px ${U.MONO}`, gone ? c.faint : c.dim);
    }
    ctx.restore();
  }

  function drawPI(ctx, c, t, S) {
    const P = S.pi, x = 452, y = 108, w = 248, h = 128;
    const e = U.ease(P.t / 0.3);
    ctx.save(); ctx.globalAlpha = e;
    // the PI: a little figure in a lab coat with glasses
    const ax = 438, ay = 206;
    ctx.fillStyle = U.alpha(c.ink, 0.9);
    ctx.beginPath(); ctx.moveTo(ax - 14, ay + 30); ctx.quadraticCurveTo(ax, ay + 4, ax + 14, ay + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.p[1]; ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(ax - 4, ay - 1, 3, 0, Math.PI * 2); ctx.moveTo(ax + 7, ay - 1); ctx.arc(ax + 4, ay - 1, 3, 0, Math.PI * 2); ctx.stroke();
    // bubble
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.88 : 0.96); U.roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = U.alpha(c.p[1], 0.75); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.88 : 0.96);
    ctx.beginPath(); ctx.moveTo(x + 8, y + h - 30); ctx.lineTo(ax + 8, ay - 14); ctx.lineTo(x + 8, y + h - 14); ctx.closePath(); ctx.fill();
    U.text(ctx, "YOUR PI SAYS", x + 16, y + 16, `700 11px ${U.MONO}`, c.p[1], "left");
    const shown = P.msg.slice(0, Math.floor(Math.max(0, P.t - 0.25) * 38));
    const lines = wrap(ctx, P.msg, w - 32, `500 14px ${U.SANS}`);
    let n = shown.length;
    lines.slice(0, 3).forEach((ln, j) => {
      const part = ln.slice(0, Math.max(0, n)); n -= ln.length + 1;
      U.text(ctx, part, x + 16, y + 40 + j * 19, `500 14px ${U.SANS}`, c.ink, "left");
    });
    if (shown.length >= P.msg.length) {
      const f = U.ease((P.t - 0.25 - P.msg.length / 38) / 0.8) * (P.conf / 100);
      U.text(ctx, `CONFIDENCE ${Math.round(f * 100)}%`, x + 16, y + h - 26, `700 10px ${U.MONO}`, c.dim, "left");
      ctx.fillStyle = c.line; U.roundRect(ctx, x + 16, y + h - 17, w - 32, 6, 3); ctx.fill();
      ctx.fillStyle = P.conf >= 80 ? c.good : P.conf >= 60 ? c.warn : c.bad; U.roundRect(ctx, x + 16, y + h - 17, Math.max(6, (w - 32) * f), 6, 3); ctx.fill();
    }
    ctx.restore();
  }

  function drawQuestion(ctx, c, t, S) {
    if (!S.q) return;
    const e = S.phase === "ask" ? U.ease(S.phaseT / 0.45) : 1;
    ctx.save();
    ctx.globalAlpha = e; ctx.translate(0, (1 - e) * 14);
    const glow = c.dark ? 1 : 0;
    U.roundRect(ctx, QX, QY, QW, QH, 22);
    const g = ctx.createLinearGradient(QX, 0, QX + QW, 0);
    g.addColorStop(0, U.alpha(c.p[2], c.dark ? 0.28 : 0.16)); g.addColorStop(0.5, U.alpha(c.panel, c.dark ? 0.92 : 0.97)); g.addColorStop(1, U.alpha(c.p[2], c.dark ? 0.28 : 0.16));
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = U.alpha(c.p[2], 0.8); ctx.shadowBlur = 16 * glow;
    ctx.strokeStyle = c.p[2]; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = U.alpha(c.p[2], 0.3); ctx.lineWidth = 1; U.roundRect(ctx, QX + 6, QY + 6, QW - 12, QH - 12, 17); ctx.stroke();
    // a sheen of light that sweeps across the panel
    ctx.save();
    U.roundRect(ctx, QX, QY, QW, QH, 22); ctx.clip();
    const sx = QX - 160 + ((t * 170) % (QW + 320));
    const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0);
    sg.addColorStop(0, U.alpha(c.ink, 0)); sg.addColorStop(0.5, U.alpha(c.ink, c.dark ? 0.07 : 0.05)); sg.addColorStop(1, U.alpha(c.ink, 0));
    ctx.fillStyle = sg; ctx.fillRect(sx - 60, QY, 120, QH);
    ctx.restore();
    // tab with the stakes
    const tag = `QUESTION ${S.qi + 1} · FOR ${money(LADDER[S.qi])}`;
    ctx.fillStyle = c.p[2]; U.roundRect(ctx, QX + 24, QY - 11, 222, 22, 11); ctx.fill();
    U.text(ctx, tag, QX + 135, QY, `800 11px ${U.MONO}`, onBead(c));
    const tier = ["INTRO", "COLLEGE", "ADVANCED"][tierIdx(S.qi)];
    ctx.fillStyle = U.alpha(c.panel, 0.95); U.roundRect(ctx, QX + QW - 124, QY - 11, 100, 22, 11); ctx.fill();
    ctx.strokeStyle = U.alpha(c.p[2], 0.7); ctx.lineWidth = 1; ctx.stroke();
    U.text(ctx, tier, QX + QW - 74, QY, `700 10px ${U.MONO}`, c.p[2]);
    const F = fit(ctx, S.q.text, QW - 60, [22, 20, 18, 16], 3, 600);
    const lh = F.sz * 1.3, y0 = QY + QH / 2 - ((F.l.length - 1) * lh) / 2 + 3;
    F.l.forEach((ln, j) => U.text(ctx, ln, QX + QW / 2, y0 + j * lh, F.f, c.ink));
    ctx.restore();
  }

  // answer bar: a rounded capsule end holding the letter badge, and a slanted cut on the far end
  function barPath(ctx, x, y, w, h) {
    const r = h / 2, k = 18;
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - k, y + h); ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();
  }

  function drawBar(ctx, c, t, S, i) {
    if (!S.q) return;
    const b = BAR(i), o = S.opts[i];
    let app = 1;
    if (S.phase === "ask") app = U.ease((S.phaseT - 0.3 - i * 0.12) / 0.3);
    if (app <= 0) return;
    const removed = S.removed.has(i);
    const ph = S.phase, revealed = ph === "reveal" || ph === "walked" || ph === "won";
    const isRight = i === S.correct, isSel = i === S.sel;
    let col = c.p[2], fillA = 0.08, dim = 1, flash = 0;
    if (ph === "choose") {
      if (isSel) { col = c.accent; fillA = 0.22; } else if (S.hover === i) { fillA = 0.16; }
    } else if (ph === "lock") {
      if (isSel) { col = c.warn; fillA = 0.2 + 0.2 * (0.5 + 0.5 * Math.sin(t * (6 + 10 * S.phaseT / S.lockDur))); } else dim = 0.45;
    } else if (revealed) {
      const playerWrong = S.timedOut || S.sel !== S.correct || ph === "walked";
      if (isRight) { col = c.good; fillA = 0.32; if (playerWrong && S.phaseT < 2.4) flash = Math.sin(S.phaseT * 16) > 0 ? 1 : 0; fillA += 0.25 * flash; }
      else if (isSel && !S.timedOut && ph !== "walked") { col = c.bad; fillA = 0.3; }
      else dim = 0.4;
    }
    ctx.save();
    ctx.globalAlpha = app * (removed ? 0.18 : dim);
    ctx.translate((1 - app) * -26, 0);
    barPath(ctx, b.x, b.y, b.w, b.h);
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.88 : 0.96); ctx.fill();
    ctx.fillStyle = U.alpha(col, fillA); ctx.fill();
    const lit = col !== c.p[2] || S.hover === i;
    ctx.shadowColor = U.alpha(col, 0.9); ctx.shadowBlur = c.dark && lit ? 18 : 0;
    ctx.strokeStyle = lit ? col : U.alpha(col, 0.6); ctx.lineWidth = lit ? 2.5 : 1.6; ctx.stroke();
    ctx.shadowBlur = 0;
    // letter badge
    const r = b.h / 2;
    ctx.fillStyle = lit ? col : U.alpha(c.p[2], 0.85);
    ctx.beginPath(); ctx.arc(b.x + r, b.y + r, r - 8, 0, Math.PI * 2); ctx.fill();
    U.text(ctx, LETTERS[i], b.x + r, b.y + r + 1, `800 17px ${U.MONO}`, onBead(c));
    if (removed) {
      U.text(ctx, "knocked out", b.x + b.h + 8, b.y + r, `600 13px ${U.MONO}`, c.faint, "left");
    } else {
      const F = fit(ctx, o.text, b.w - b.h - 30, [18, 16, 15, 14, 13], 2, 600);
      const lh = F.sz * 1.2, y0 = b.y + r - ((F.l.length - 1) * lh) / 2 + 1;
      F.l.forEach((ln, j) => U.text(ctx, ln, b.x + b.h + 6, y0 + j * lh, F.f, c.ink, "left"));
    }
    if (revealed && isRight) U.text(ctx, "✓", b.x + b.w - 34, b.y + r, `800 20px ${U.SANS}`, c.good);
    if (revealed && isSel && !isRight && !S.timedOut && ph !== "walked") U.text(ctx, "✕", b.x + b.w - 34, b.y + r, `800 18px ${U.SANS}`, c.bad);
    ctx.restore();
  }

  function drawFooter(ctx, c, t, S) {
    const f = FOOT, ph = S.phase;
    ctx.fillStyle = U.alpha(c.panel, c.dark ? 0.66 : 0.85); U.roundRect(ctx, f.x, f.y, f.w, f.h, 14); ctx.fill();
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke();
    if (ph === "choose" && S.walkT > 0) {
      ctx.fillStyle = U.alpha(c.warn, 0.16 + (S.hoverWalk ? 0.1 : 0)); U.roundRect(ctx, f.x, f.y, f.w, f.h, 14); ctx.fill();
      ctx.strokeStyle = c.warn; ctx.lineWidth = 2; ctx.stroke();
      U.text(ctx, `Walk away with ${money(S.banked)}?`, f.x + f.w / 2, f.y + 30, `800 20px ${U.SANS}`, c.warn);
      U.text(ctx, "Press W again or click here to take the money. Pick an answer to stay in.", f.x + f.w / 2, f.y + 56, `600 12px ${U.SANS}`, c.dim);
      ctx.fillStyle = c.warn; ctx.fillRect(f.x + 20, f.y + f.h - 12, (f.w - 40) * (S.walkT / 3.5), 3);
      return;
    }
    if (ph === "choose" || ph === "ask") {
      const first = S.qi === 0;
      const a = first ? 0.75 + 0.25 * Math.sin(t * 3) : 1;
      const hc = first ? U.alpha(c.ink, a) : c.dim;
      U.text(ctx, "Pick: 1–4 or A–D (or click)  ·  Lock in: Space or click again", f.x + 18, f.y + 26, `600 12px ${U.MONO}`, hc, "left");
      U.text(ctx, "Lifelines: Q Knockout · X Lab Meeting · Z Ask your PI", f.x + 18, f.y + 47, `600 12px ${U.MONO}`, hc, "left");
      U.text(ctx, "W walks away with what you've banked", f.x + 18, f.y + 68, `600 12px ${U.MONO}`, c.faint, "left");
      if (S.sel >= 0 && ph === "choose") {
        const r = LOCKBTN, p = 0.5 + 0.5 * Math.sin(t * 5);
        ctx.fillStyle = U.alpha(c.warn, S.hoverLock ? 0.4 : 0.18 + 0.1 * p); U.roundRect(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
        ctx.strokeStyle = c.warn; ctx.lineWidth = 2; ctx.stroke();
        U.text(ctx, "LOCK IN", r.x + r.w / 2, r.y + 21, `800 16px ${U.MONO}`, c.warn);
        U.text(ctx, `${LETTERS[S.sel]} · Space`, r.x + r.w / 2, r.y + 40, `600 11px ${U.MONO}`, c.dim);
      }
      return;
    }
    if (ph === "lock") {
      const dots = ".".repeat(1 + (Math.floor(S.phaseT * 4) % 3));
      U.text(ctx, `${LETTERS[S.sel]} is locked in${dots}`, f.x + f.w / 2, f.y + 34, `800 22px ${U.SANS}`, c.warn);
      U.text(ctx, `Playing for ${money(LADDER[S.qi])}`, f.x + f.w / 2, f.y + 62, `600 13px ${U.MONO}`, c.dim);
      return;
    }
    if (ph === "reveal" || ph === "walked" || ph === "won") {
      const ok = ph === "won" || (ph === "reveal" && !S.timedOut && S.sel === S.correct);
      const head = ph === "won" ? `Correct! ${money(1000000)} research grant!`
        : ph === "walked" ? `You walk away with ${money(S.banked)}. The answer was ${LETTERS[S.correct]}.`
        : ok ? `Correct! ${money(S.banked)} banked${SAFE.includes(S.qi) ? " · safe haven reached" : ""}`
        : S.timedOut ? `Time's up! The answer was ${LETTERS[S.correct]}.` : `Not quite. The answer was ${LETTERS[S.correct]}.`;
      const hc = ok ? c.good : ph === "walked" ? c.warn : c.bad;
      U.text(ctx, head, f.x + 18, f.y + 22, `800 17px ${U.SANS}`, hc, "left");
      const L = wrap(ctx, S.q.why, f.w - (ok && ph === "reveal" ? 190 : 40), `500 13px ${U.SANS}`);
      L.slice(0, 3).forEach((ln, j) => U.text(ctx, ln, f.x + 18, f.y + 46 + j * 17, `500 13px ${U.SANS}`, c.ink, "left"));
      if (ok && ph === "reveal" && S.phaseT > 0.8) {
        const p = 0.55 + 0.45 * Math.sin(t * 4);
        U.text(ctx, "Space / click ▸", f.x + f.w - 18, f.y + 64, `700 12px ${U.MONO}`, U.alpha(c.accent2, p), "right");
        U.text(ctx, "next question", f.x + f.w - 18, f.y + 80, `600 11px ${U.MONO}`, c.faint, "right");
      }
    }
  }

  /* ---------------- attract-mode preview for the cabinet ---------------- */
  function preview(ctx, t, w, h, c) {
    ctx.save();
    // two sweeping beams
    [[40, c.p[2]], [220, c.accent]].forEach(([x0, col], i) => {
      const a = Math.sin(t * 0.8 + i * 2) * 0.35, L = 170, sp = 0.12;
      ctx.fillStyle = U.alpha(col, 0.14);
      ctx.beginPath(); ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + Math.sin(a - sp) * L, Math.cos(a - sp) * L * 0.85);
      ctx.lineTo(x0 + Math.sin(a + sp) * L, Math.cos(a + sp) * L * 0.85);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    drawLogo(ctx, c, 46, 50, 26, t);
    // question panel and four answers; one locks in amber, then turns green
    ctx.fillStyle = U.alpha(c.p[2], 0.14); U.roundRect(ctx, 92, 30, 148, 26, 10); ctx.fill();
    ctx.strokeStyle = c.p[2]; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = U.alpha(c.ink, 0.5); ctx.fillRect(108, 41, 116, 4);
    const cyc = (t % 3) / 3, pick = Math.floor(t / 3) % 4;
    for (let i = 0; i < 4; i++) {
      const x = 92 + (i % 2) * 76, y = 66 + Math.floor(i / 2) * 26;
      let col = c.p[2], a = 0.1;
      if (i === pick && cyc > 0.35) { col = cyc > 0.7 ? c.good : c.warn; a = cyc > 0.7 ? 0.45 : 0.2 + 0.2 * Math.sin(t * 14); }
      barPath(ctx, x, y, 70, 20);
      ctx.fillStyle = U.alpha(col, a); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 10, y + 10, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = U.alpha(c.ink, 0.4); ctx.fillRect(x + 22, y + 8, 30, 3);
    }
    // the ladder climbing on the right
    const step = Math.floor(t * 1.2) % 9;
    for (let k = 0; k < 9; k++) {
      const y = 134 - k * 14;
      const on = k === step, won = k < step;
      ctx.fillStyle = on ? U.alpha(c.p[2], 0.4) : U.alpha(c.ink, 0.06);
      U.roundRect(ctx, 254, y - 5, 58, 11, 4); ctx.fill();
      ctx.fillStyle = won ? c.good : k === 4 || k === 8 ? c.accent2 : U.alpha(c.ink, 0.35);
      ctx.fillRect(278, y - 1, 28, 3);
    }
    // stage floor glow
    ctx.save(); ctx.translate(166, 146); ctx.scale(1, 0.16);
    ctx.strokeStyle = U.alpha(c.accent2, 0.5); ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = t * 20;
    ctx.beginPath(); ctx.arc(0, 0, 70, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.restore();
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
