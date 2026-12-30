// symbole|nom|masse molaire|électronégativité|rayon covalent (pm)|famille|où on le trouve
// familles : a alcalin, b alcalino-terreux, t transition, p métal pauvre, m métalloïde,
//            n non-métal, h halogène, g gaz noble, l lanthanide, c actinide, u mal connu
const ELEMENTS_TXT = `H|Hydrogène|1.008|2.20|31|n|L'élément le plus abondant de l'Univers : il alimente les étoiles.
He|Hélium|4.0026|0|28|g|Gonfle les ballons et refroidit les aimants des IRM.
Li|Lithium|6.94|0.98|128|a|Au cœur des batteries de téléphones et de voitures.
Be|Béryllium|9.0122|1.57|96|b|Léger et rigide, il forme les miroirs du télescope James-Webb.
B|Bore|10.81|2.04|84|m|Dans le verre Pyrex, qui supporte les chocs de température.
C|Carbone|12.011|2.55|76|n|Base de toute la vie connue, mais aussi du diamant et du graphite.
N|Azote|14.007|3.04|71|n|Forme 78 % de l'air que tu respires.
O|Oxygène|15.999|3.44|66|n|Forme 21 % de l'air et presque la moitié de la croûte terrestre.
F|Fluor|18.998|3.98|57|h|L'élément le plus réactif : il attaque presque tout.
Ne|Néon|20.180|0|58|g|Donne la lumière rouge orangé des enseignes.
Na|Sodium|22.990|0.93|166|a|Métal mou qui réagit violemment avec l'eau. On le trouve dans le sel.
Mg|Magnésium|24.305|1.31|141|b|Au centre de la chlorophylle des plantes.
Al|Aluminium|26.982|1.61|121|p|Canettes, avions, papier de cuisine.
Si|Silicium|28.085|1.90|111|m|Dans le sable, le verre et les puces électroniques.
P|Phosphore|30.974|2.19|107|n|Dans l'ADN, les os et les engrais.
S|Soufre|32.06|2.58|105|n|Poudre jaune que l'on trouve près des volcans.
Cl|Chlore|35.45|3.16|102|h|Gaz jaune-vert toxique, utilisé pour désinfecter l'eau.
Ar|Argon|39.95|0|106|g|Presque 1 % de l'air. Il protège les soudures.
K|Potassium|39.098|0.82|203|a|Indispensable aux nerfs et aux muscles, présent dans la banane.
Ca|Calcium|40.078|1.00|176|b|Os, dents, coquilles et calcaire.
Sc|Scandium|44.956|1.36|170|t|Renforce l'aluminium de certains cadres de vélo.
Ti|Titane|47.867|1.54|160|t|Solide et léger : prothèses et avions.
V|Vanadium|50.942|1.63|153|t|Rend les aciers à outils plus résistants.
Cr|Chrome|51.996|1.66|139|t|Rend l'acier inoxydable et colore le rubis.
Mn|Manganèse|54.938|1.55|139|t|Dans les piles et dans l'acier.
Fe|Fer|55.845|1.83|132|t|Dans l'acier, le noyau de la Terre et ton sang.
Co|Cobalt|58.933|1.88|126|t|Donne le célèbre bleu de cobalt. Présent dans la vitamine B12.
Ni|Nickel|58.693|1.91|124|t|Dans les pièces de monnaie et l'inox.
Cu|Cuivre|63.546|1.90|132|t|Fils électriques et tuyaux.
Zn|Zinc|65.38|1.65|122|t|Couvre les toits de Paris et protège l'acier de la rouille.
Ga|Gallium|69.723|1.81|122|p|Fond dans la main, à 29,8 °C.
Ge|Germanium|72.630|2.01|120|m|Dans les fibres optiques et les lentilles infrarouges.
As|Arsenic|74.922|2.18|119|m|Poison célèbre, utile dans certains semi-conducteurs.
Se|Sélénium|78.971|2.55|120|n|Oligo-élément présent dans la noix du Brésil.
Br|Brome|79.904|2.96|120|h|Un des deux seuls éléments liquides à 20 °C.
Kr|Krypton|83.798|0|116|g|Gaz rare utilisé dans certains double vitrages.
Rb|Rubidium|85.468|0.82|220|a|Sert dans des horloges atomiques.
Sr|Strontium|87.62|0.95|195|b|Donne le rouge des feux d'artifice.
Y|Yttrium|88.906|1.22|190|t|Dans des lasers et des luminophores.
Zr|Zirconium|91.224|1.33|175|t|Gaine le combustible des centrales nucléaires.
Nb|Niobium|92.906|1.6|164|t|Dans les aimants supraconducteurs.
Mo|Molybdène|95.95|2.16|154|t|Rend l'acier résistant à la chaleur.
Tc|Technétium|97|1.9|147|t|Radioactif, très utilisé en imagerie médicale.
Ru|Ruthénium|101.07|2.2|146|t|Durcit le platine et sert de catalyseur.
Rh|Rhodium|102.91|2.28|142|t|Dans les pots catalytiques, plus rare que l'or.
Pd|Palladium|106.42|2.20|139|t|Absorbe jusqu'à 900 fois son volume d'hydrogène.
Ag|Argent|107.87|1.93|145|t|Le meilleur conducteur d'électricité des métaux.
Cd|Cadmium|112.41|1.69|144|t|Toxique, autrefois courant dans les piles rechargeables.
In|Indium|114.82|1.78|142|p|Dans la couche transparente des écrans tactiles.
Sn|Étain|118.71|1.96|139|p|Avec le cuivre, il forme le bronze.
Sb|Antimoine|121.76|2.05|139|m|Retarde le feu dans certains plastiques.
Te|Tellure|127.60|2.1|138|m|Dans certains panneaux solaires.
I|Iode|126.90|2.66|139|h|Nécessaire à la thyroïde, ajouté au sel de table.
Xe|Xénon|131.29|2.6|140|g|Propulse des satellites. Un des rares gaz nobles à former des composés.
Cs|Césium|132.91|0.79|244|a|Définit la durée exacte de la seconde.
Ba|Baryum|137.33|0.89|215|b|Donne le vert des feux d'artifice.
La|Lanthane|138.91|1.10|207|l|Dans les verres d'objectifs photo.
Ce|Cérium|140.12|1.12|204|l|Fait les étincelles des pierres à briquet.
Pr|Praséodyme|140.91|1.13|203|l|Colore des verres en jaune-vert.
Nd|Néodyme|144.24|1.14|201|l|Dans les aimants les plus puissants du commerce.
Pm|Prométhium|145|1.13|199|l|Radioactif et presque introuvable dans la nature.
Sm|Samarium|150.36|1.17|198|l|Aimants qui résistent à la chaleur.
Eu|Europium|151.96|1.2|198|l|Fait briller en rouge les encres de sécurité des billets en euros.
Gd|Gadolinium|157.25|1.20|196|l|Produit de contraste pour les IRM.
Tb|Terbium|158.93|1.2|194|l|Luminophore vert des écrans.
Dy|Dysprosium|162.50|1.22|192|l|Dans les aimants des éoliennes.
Ho|Holmium|164.93|1.23|192|l|Dans des lasers chirurgicaux.
Er|Erbium|167.26|1.24|189|l|Amplifie le signal dans les fibres optiques.
Tm|Thulium|168.93|1.25|190|l|Source de rayons X portable.
Yb|Ytterbium|173.05|1.1|187|l|Dans des horloges atomiques très précises.
Lu|Lutécium|174.97|1.27|187|l|Utilisé contre certains cancers. Nommé d'après Lutèce, l'ancien Paris.
Hf|Hafnium|178.49|1.3|175|t|Dans les barres de contrôle nucléaires et les processeurs.
Ta|Tantale|180.95|1.5|170|t|Dans les condensateurs des téléphones.
W|Tungstène|183.84|2.36|162|t|Fond à 3 422 °C, record des métaux.
Re|Rhénium|186.21|1.9|151|t|Dans les turbines des avions.
Os|Osmium|190.23|2.2|144|t|L'élément le plus dense.
Ir|Iridium|192.22|2.20|141|t|Sa trace dans les roches a révélé l'astéroïde lié à la fin des dinosaures.
Pt|Platine|195.08|2.28|136|t|Bijoux, catalyseurs et médicaments anticancéreux.
Au|Or|196.97|2.54|136|t|Ne rouille jamais. Né dans des événements cosmiques violents.
Hg|Mercure|200.59|2.00|132|t|Le seul métal liquide à 20 °C. Toxique.
Tl|Thallium|204.38|1.62|145|p|Très toxique, ancien raticide.
Pb|Plomb|207.2|2.33|146|p|Dense et toxique. Il arrête les rayons X.
Bi|Bismuth|208.98|2.02|148|p|Forme des cristaux en escalier aux couleurs d'arc-en-ciel.
Po|Polonium|209|2.0|140|p|Très radioactif, découvert par Marie et Pierre Curie.
At|Astate|210|2.2|150|h|L'élément naturel le plus rare sur Terre.
Rn|Radon|222|2.2|150|g|Gaz radioactif qui peut s'accumuler dans les caves.
Fr|Francium|223|0.79|260|a|Découvert en 1939 par Marguerite Perey. Il disparaît en quelques minutes.
Ra|Radium|226|0.9|221|b|Découvert par les Curie, il luit dans le noir.
Ac|Actinium|227|1.1|215|c|Radioactif, étudié contre le cancer.
Th|Thorium|232.04|1.3|206|c|Combustible nucléaire possible.
Pa|Protactinium|231.04|1.5|200|c|Très rare et radioactif.
U|Uranium|238.03|1.38|196|c|Combustible des centrales nucléaires.
Np|Neptunium|237|1.36|190|c|Premier élément découvert après l'uranium.
Pu|Plutonium|244|1.28|187|c|A alimenté les sondes Voyager.
Am|Américium|243|1.3|180|c|Dans certains anciens détecteurs de fumée.
Cm|Curium|247|1.3|169|c|Nommé en l'honneur des Curie.
Bk|Berkélium|247|1.3|168|c|Produit en quantités infimes, en réacteur.
Cf|Californium|251|1.3|168|c|Source de neutrons.
Es|Einsteinium|252|1.3|165|c|Découvert dans les débris d'un essai nucléaire.
Fm|Fermium|257|1.3|167|c|Nommé en l'honneur d'Enrico Fermi.
Md|Mendélévium|258|1.3|173|c|Nommé en l'honneur de Mendeleïev, père du tableau périodique.
No|Nobélium|259|1.3|176|c|Produit atome par atome.
Lr|Lawrencium|262|1.3|161|c|Produit en accélérateur de particules.
Rf|Rutherfordium|267|0|157|t|Synthétique, très instable.
Db|Dubnium|268|0|149|t|Nommé d'après la ville de Doubna, en Russie.
Sg|Seaborgium|269|0|143|t|Synthétique, très instable.
Bh|Bohrium|270|0|141|t|Nommé en l'honneur de Niels Bohr.
Hs|Hassium|269|0|134|t|Nommé d'après la Hesse, en Allemagne.
Mt|Meitnérium|278|0|129|u|Nommé en l'honneur de Lise Meitner.
Ds|Darmstadtium|281|0|128|u|Seuls quelques atomes ont été produits.
Rg|Roentgenium|282|0|121|u|Nommé d'après le découvreur des rayons X.
Cn|Copernicium|285|0|122|u|Nommé en l'honneur de Copernic.
Nh|Nihonium|286|0|136|u|Découvert au Japon.
Fl|Flérovium|289|0|143|u|Seuls quelques atomes ont été produits.
Mc|Moscovium|290|0|162|u|Se désintègre en moins d'une seconde.
Lv|Livermorium|293|0|175|u|Se désintègre en quelques centièmes de seconde.
Ts|Tennesse|294|0|165|u|Annoncé en 2010, un des derniers venus du tableau.
Og|Oganesson|294|0|157|u|Le plus lourd élément connu.`;

// formule|nom|nom courant|état à 20 °C (g, l, s)|structure (SMILES ; vide = générée par les ions)|réaction|c'est quoi|dans la vraie vie|danger
const CATALOGUE_TXT = `
#Corps simples
H2|Dihydrogène||g|[H][H]|2H2O → 2H2 + O2|Le gaz le plus léger. Il brûle dans l'oxygène en ne donnant que de l'eau.|Dans les étoiles, il est présent depuis le Big Bang. Sur Terre, on l'extrait surtout du gaz naturel avec de la vapeur d'eau, ou en faisant passer un courant électrique dans l'eau (électrolyse).|Très inflammable.
O2|Dioxygène|Oxygène de l'air|g|O=O|6CO2 + 6H2O → C6H12O6 + 6O2|Le gaz que tu respires et qui permet au feu de brûler.|Les plantes, les algues et des bactéries le fabriquent par photosynthèse, avec la lumière du Soleil. L'industrie le sépare de l'air refroidi jusqu'à devenir liquide.|
O3|Ozone||g|O=[O]=O|3O2 → 2O3|Un gaz bleuté à l'odeur piquante. En altitude, il filtre les ultraviolets du Soleil.|Les ultraviolets ou les éclairs cassent des molécules O2. Les atomes libérés se fixent sur d'autres O2 et donnent O3.|Irritant pour les poumons au niveau du sol.
N2|Diazote|Azote de l'air|g|N#N||Le gaz principal de l'air : 78 %. Sa triple liaison le rend très peu réactif.|L'atmosphère l'a accumulé grâce aux volcans et à des bactéries. L'industrie l'obtient en distillant l'air liquide.|
F2|Difluor||g|FF|2HF → H2 + F2|Un gaz jaune pâle, le plus réactif des corps simples.|Presque absent de la nature. On le produit par électrolyse de fluorure d'hydrogène, un procédé mis au point par Henri Moissan en 1886.|Extrêmement toxique et corrosif.
Cl2|Dichlore|Chlore|g|ClCl|2NaCl + 2H2O → 2NaOH + H2 + Cl2|Un gaz jaune-vert qui désinfecte l'eau et sert à fabriquer le PVC.|Les usines font passer un courant électrique dans de l'eau salée : le chlore se dégage d'un côté, l'hydrogène de l'autre.|Toxique. Ne mélange jamais eau de Javel et acide : cela en libère.
Br2|Dibrome|Brome|l|BrBr|Cl2 + 2NaBr → 2NaCl + Br2|Un liquide rouge-brun qui s'évapore en vapeurs orange.|On l'extrait des eaux très salées, comme celles de la mer Morte : le chlore prend la place du brome.|Toxique et corrosif.
I2|Diiode|Iode|s|II|Cl2 + 2NaI → 2NaCl + I2|Des cristaux gris violacé qui donnent une vapeur violette. C'est un antiseptique.|Les algues le concentrent depuis l'eau de mer. L'industrie le tire surtout de saumures et de minerais du Chili.|
P4|Tétraphosphore|Phosphore blanc|s|P12P3P1P23||Quatre atomes en pyramide, une forme si tendue qu'elle s'enflamme à l'air.|Absent de la nature. On chauffe du minerai de phosphate avec du sable et du charbon dans un four électrique.|S'enflamme spontanément à l'air. Très toxique.
S8|Octasoufre|Soufre jaune|s|S1SSSSSSS1|16H2S + 8SO2 → 3S8 + 16H2O|Le soufre jaune que tu vois en poudre : une couronne de huit atomes.|Il se dépose au bord des fumerolles des volcans, quand leurs gaz se rencontrent. L'industrie le récupère en purifiant le gaz et le pétrole.|
#Eau, air et gaz
H2O|Eau||l|O|2H2 + O2 → 2H2O|Le liquide de la vie. Sa forme coudée la rend polaire, et c'est pour cela qu'elle dissout si bien le sel et le sucre.|L'hydrogène brûle dans l'oxygène et donne de l'eau. Elle se forme aussi dans l'espace, à la surface de grains de poussière glacés, et dans tes cellules quand tu respires.|
H2O2|Peroxyde d'hydrogène|Eau oxygénée|l|OO|H2 + O2 → H2O2|Un désinfectant et un décolorant.|Ton corps en fabrique un peu pour tuer les microbes. L'industrie combine hydrogène et oxygène grâce à une molécule intermédiaire, l'anthraquinone.|Corrosif quand il est concentré.
CO|Monoxyde de carbone||g|[C]#[O]|2C + O2 → 2CO|Un gaz sans odeur ni couleur qui prend la place de l'oxygène dans le sang.|Il se forme quand un combustible brûle sans assez d'air : chauffage mal réglé, moteur, incendie. Ajoute un O et il devient du CO2.|Mortel et indétectable à l'odeur. Un détecteur sauve des vies.
CO2|Dioxyde de carbone|Gaz carbonique|g|O=C=O|C + O2 → CO2|Le gaz des boissons pétillantes, celui que tu expires. C'est aussi le principal gaz à effet de serre dû aux activités humaines.|Il apparaît quand du carbone brûle avec assez d'oxygène, quand les êtres vivants respirent et quand le sucre fermente.|
CH4|Méthane|Gaz naturel|g|C|CO2 + 4H2 → CH4 + 2H2O|Le composant principal du gaz de ville. Un carbone au centre de quatre hydrogènes.|Des microbes le produisent sans oxygène, dans les marais, les rizières et l'estomac des vaches. Le gaz fossile vient de matière vivante enfouie pendant des millions d'années.|Inflammable et puissant gaz à effet de serre.
NH3|Ammoniac||g|N|N2 + 3H2 → 2NH3|Un gaz à l'odeur très piquante, base de la plupart des engrais.|Des bactéries du sol le fabriquent à partir de l'air. L'industrie force l'azote et l'hydrogène à réagir sur du fer, à haute pression : c'est le procédé Haber-Bosch.|Toxique et irritant.
N2O|Protoxyde d'azote|Gaz hilarant|g|N#[N]=O||Un anesthésique léger, et le gaz des bombes de chantilly.|Les bactéries du sol le dégagent, surtout là où il y a beaucoup d'engrais.|Son usage récréatif peut causer de graves atteintes nerveuses.
NO|Monoxyde d'azote||g|[N]=O|N2 + O2 → 2NO|Dans ton corps, il dilate les vaisseaux sanguins. Dans l'air, c'est un polluant.|La chaleur d'un éclair ou d'un moteur oblige l'azote et l'oxygène de l'air à réagir.|Toxique.
NO2|Dioxyde d'azote||g|O=[N]=O|2NO + O2 → 2NO2|Un gaz roux, visible dans la brume brune des grandes villes.|Le NO des moteurs s'oxyde tout seul au contact de l'air.|Toxique pour les poumons.
SO2|Dioxyde de soufre||g|O=S=O|S8 + 8O2 → 8SO2|Un gaz à l'odeur d'allumette. À petite dose, il conserve le vin et les fruits secs.|Les volcans en rejettent beaucoup. Il se forme dès que du soufre brûle, par exemple dans le charbon.|Irritant, à l'origine des pluies acides.
SO3|Trioxyde de soufre||l|O=S(=O)=O|2SO2 + O2 → 2SO3|L'étape juste avant l'acide sulfurique.|L'industrie fait réagir SO2 et oxygène sur un catalyseur au vanadium. Dans l'air, la même réaction est très lente.|Réagit violemment avec l'eau.
H2S|Sulfure d'hydrogène|Gaz d'œuf pourri|g|S|8H2 + S8 → 8H2S|Le gaz des œufs pourris et des sources chaudes.|Des bactéries le produisent en décomposant la matière sans oxygène. Les volcans en dégagent aussi.|Très toxique, et l'odorat cesse vite de le détecter.
N2H4|Hydrazine||l|NN||Un carburant qui sert à orienter des satellites.|Presque absente de la nature. L'industrie la fabrique en oxydant de l'ammoniac.|Très toxique et inflammable.
CS2|Disulfure de carbone||l|S=C=S|4C + S8 → 4CS2|Un solvant qui sert à fabriquer la viscose et la cellophane.|Les volcans et les marais en dégagent un peu. L'industrie combine du méthane et du soufre à chaud.|Très inflammable et toxique.
SF6|Hexafluorure de soufre||g|FS(F)(F)(F)(F)F|S8 + 24F2 → 8SF6|Un gaz très lourd, isolant électrique. Six atomes dessinent un octaèdre parfait.|Entièrement artificiel : on brûle du soufre dans du fluor.|Environ 24 000 fois plus réchauffant que le CO2.
PH3|Phosphine||g|P||Un gaz proche de l'ammoniac, dans la famille du phosphore.|Il s'en forme des traces dans les marais. Jupiter en contient dans son atmosphère.|Très toxique.
SiH4|Silane||g|[SiH4]||Le cousin du méthane, où le silicium remplace le carbone.|Artificiel. L'électronique l'utilise pour déposer de fines couches de silicium.|S'enflamme spontanément à l'air.
#Acides
HCl|Chlorure d'hydrogène|Acide chlorhydrique (dans l'eau)|g|Cl|H2 + Cl2 → 2HCl|Dissous dans l'eau, il devient l'acide de ton estomac.|Ton estomac en sécrète pour digérer. L'industrie combine hydrogène et chlore, ou le récupère en fabriquant des plastiques.|Corrosif.
HF|Fluorure d'hydrogène|Acide fluorhydrique (dans l'eau)|g|F|CaF2 + H2SO4 → CaSO4 + 2HF|Le seul acide courant qui attaque le verre.|On traite la fluorine, un minéral, par l'acide sulfurique.|Extrêmement dangereux, même sur la peau.
HBr|Bromure d'hydrogène||g|Br|H2 + Br2 → 2HBr|Un gaz qui donne un acide fort dans l'eau.|L'industrie combine directement l'hydrogène et le brome. Les volcans en émettent un peu.|Corrosif.
HI|Iodure d'hydrogène||g|I|H2 + I2 → 2HI|Un gaz qui donne l'un des acides simples les plus forts.|L'hydrogène et l'iode réagissent à chaud, et la réaction peut aussi repartir en arrière.|Corrosif.
H2SO4|Acide sulfurique|Vitriol|l|OS(=O)(=O)O|SO3 + H2O → H2SO4|Le produit chimique le plus fabriqué au monde. Il remplit les batteries de voiture.|Dans l'air, il naît du SO2 et de l'eau : ce sont les pluies acides. L'industrie part du soufre, puis du SO2, puis du SO3. Les nuages de Vénus en sont faits.|Très corrosif.
H2SO3|Acide sulfureux||l|OS(=O)O|SO2 + H2O → H2SO3|Un acide faible, instable, qui n'existe pratiquement pas à l'état pur.|Il apparaît brièvement quand le SO2 se dissout dans la pluie.|
HNO3|Acide nitrique|Eau-forte|l|ON(=O)=O|3NO2 + H2O → 2HNO3 + NO|L'acide des graveurs, et surtout celui des engrais.|Les éclairs en créent un peu dans la pluie. L'industrie oxyde l'ammoniac, puis dissout le NO2 dans l'eau.|Corrosif et oxydant.
HNO2|Acide nitreux||l|ON=O|NO + NO2 + H2O → 2HNO2|Un acide faible et peu stable.|Il se forme la nuit dans l'air pollué, et le Soleil le détruit le matin.|
H2CO3|Acide carbonique||l|OC(=O)O|CO2 + H2O → H2CO3|Il donne le petit goût acide de l'eau gazeuse.|Le CO2 se dissout dans l'eau. La pluie, légèrement acide grâce à lui, creuse les grottes dans le calcaire.|
H3PO4|Acide phosphorique||s|OP(=O)(O)O|Ca3(PO4)2 + 3H2SO4 → 3CaSO4 + 2H3PO4|Il acidifie les colas et sert à faire des engrais.|On attaque des roches phosphatées avec de l'acide sulfurique.|
H3BO3|Acide borique||s|OB(O)O||Un antiseptique doux, aussi utilisé contre les insectes.|On le trouve près de sources volcaniques, notamment en Toscane. L'industrie le tire du borax.|
HClO|Acide hypochloreux||l|OCl|Cl2 + H2O → HClO + HCl|C'est lui qui désinfecte vraiment l'eau des piscines.|Tes globules blancs en fabriquent pour tuer les bactéries. Il se forme aussi quand le chlore se dissout dans l'eau.|
HCN|Cyanure d'hydrogène||g|C#N||Une petite molécule linéaire à l'odeur d'amande amère.|Les noyaux d'abricot et les amandes amères en libèrent. On la détecte aussi dans les nuages interstellaires.|Poison mortel.
#Sels et minéraux
NaCl|Chlorure de sodium|Sel de table|s||2Na + Cl2 → 2NaCl|Le sel de cuisine. En réalité, il n'existe pas de molécule isolée : les ions Na⁺ et Cl⁻ s'empilent en cristal cubique.|La mer s'évapore et le sel cristallise, dans les marais salants comme dans les mines, qui sont d'anciennes mers. En laboratoire, le sodium brûle dans le chlore : un métal explosif et un gaz toxique donnent un aliment.|
KCl|Chlorure de potassium|Potasse (engrais)|s||2K + Cl2 → 2KCl|Un engrais majeur et un substitut du sel.|Il s'est déposé au fond de mers disparues. On l'extrait de mines.|
NaF|Fluorure de sodium|Fluor du dentifrice|s||HF + NaOH → NaF + H2O|Le fluor des dentifrices, qui renforce l'émail.|L'industrie neutralise de l'acide fluorhydrique avec de la soude.|Toxique à forte dose.
KI|Iodure de potassium||s||2K + I2 → 2KI|Il protège la thyroïde lors d'un accident nucléaire.|L'industrie fait réagir de l'iode avec de la potasse. On l'ajoute au sel iodé.|
CaCl2|Chlorure de calcium|Sel de déneigement|s||CaCO3 + 2HCl → CaCl2 + H2O + CO2|Il fait fondre la glace des routes et absorbe l'humidité.|On l'obtient avec du calcaire et de l'acide, ou comme sous-produit de la fabrication du carbonate de sodium.|
CaF2|Fluorure de calcium|Fluorine|s||Ca + F2 → CaF2|Un minéral coloré, qui a donné son nom à la fluorescence.|Il cristallise dans les fissures des roches, à partir d'eaux chaudes souterraines.|
CaCO3|Carbonate de calcium|Calcaire, craie|s||CaO + CO2 → CaCO3|La craie, le marbre, les coquilles et le tartre de la bouilloire.|Coquillages, coraux et plancton le construisent avec le calcium et le CO2 de la mer. Leurs restes s'empilent et deviennent du calcaire.|
CaO|Oxyde de calcium|Chaux vive|s||CaCO3 → CaO + CO2|La base du ciment et du mortier.|On chauffe du calcaire vers 900 °C : le CO2 s'échappe, la chaux reste.|Brûle la peau et chauffe fortement avec l'eau.
Ca(OH)2|Hydroxyde de calcium|Chaux éteinte|s||CaO + H2O → Ca(OH)2|La chaux des murs blancs et des jardiniers.|On verse de l'eau sur de la chaux vive, avec un fort dégagement de chaleur.|Irritant.
CaSO4|Sulfate de calcium|Gypse, plâtre|s||Ca(OH)2 + H2SO4 → CaSO4 + 2H2O|La matière du plâtre et des craies d'école modernes.|Il se dépose quand l'eau de mer s'évapore. Le gypse contient en plus de l'eau, et forme les roses des sables.|
Ca3(PO4)2|Phosphate de calcium||s||3Ca(OH)2 + 2H3PO4 → Ca3(PO4)2 + 6H2O|Un proche parent du minéral des os et des dents.|Les animaux le construisent avec leur alimentation. Il s'accumule aussi en roches phosphatées.|
BaSO4|Sulfate de baryum|Barytine|s||BaCl2 + Na2SO4 → BaSO4 + 2NaCl|Une poudre blanche opaque aux rayons X, avalée avant certaines radios.|On l'extrait sous forme de barytine. En laboratoire, il précipite dès que baryum et sulfate se rencontrent.|
MgO|Oxyde de magnésium|Magnésie|s||2Mg + O2 → 2MgO|Une poudre blanche qui résiste à plus de 2 800 °C.|Le magnésium brûle avec une lumière blanche éblouissante. L'industrie chauffe plutôt du carbonate de magnésium.|
Mg(OH)2|Hydroxyde de magnésium|Lait de magnésie|s||MgO + H2O → Mg(OH)2|Un médicament contre les brûlures d'estomac.|On l'obtient en ajoutant de la chaux à l'eau de mer.|
MgSO4|Sulfate de magnésium|Sel d'Epsom|s||MgO + H2SO4 → MgSO4 + H2O|Le sel des bains relaxants. Il donne son goût amer à certaines eaux minérales.|Il cristallise à partir de sources, comme à Epsom en Angleterre.|
NaOH|Hydroxyde de sodium|Soude caustique|s||2NaCl + 2H2O → 2NaOH + H2 + Cl2|Le déboucheur de canalisations. Il transforme aussi les graisses en savon.|Il est produit en même temps que le chlore, par électrolyse de l'eau salée.|Très corrosif.
KOH|Hydroxyde de potassium|Potasse caustique|s||2KCl + 2H2O → 2KOH + H2 + Cl2|La base des savons liquides et des piles alcalines.|On l'obtenait autrefois avec de la cendre de bois et de la chaux. Aujourd'hui, c'est par électrolyse.|Très corrosif.
Na2CO3|Carbonate de sodium|Cristaux de soude|s||2NaHCO3 → Na2CO3 + H2O + CO2|Un nettoyant, et un ingrédient essentiel du verre.|On l'extrait du natron, déjà utilisé par les Égyptiens. L'industrie le fabrique avec du sel et du calcaire : c'est le procédé Solvay.|
NaHCO3|Hydrogénocarbonate de sodium|Bicarbonate|s||Na2CO3 + H2O + CO2 → 2NaHCO3|La poudre qui fait lever les gâteaux et nettoie la cuisine.|On fait barboter du CO2 dans une solution de carbonate de sodium. Au four, il relâche ce CO2 et la pâte gonfle.|
Li2CO3|Carbonate de lithium||s||2LiOH + CO2 → Li2CO3 + H2O|Un traitement des troubles bipolaires, et une matière première des batteries.|On l'extrait des lacs salés d'Amérique du Sud ou d'une roche, le spodumène.|
NaClO|Hypochlorite de sodium|Eau de Javel (dans l'eau)|s||Cl2 + 2NaOH → NaClO + NaCl + H2O|Le principe actif de l'eau de Javel, du nom d'un ancien village aujourd'hui dans Paris.|On fait passer du chlore dans de la soude. Berthollet l'a mis au point vers 1785.|Ne jamais mélanger avec un acide ou de l'ammoniaque.
CH3COONa|Acétate de sodium|Chaufferette liquide|s||CH3COOH + NaHCO3 → CH3COONa + H2O + CO2|Le sel des chaufferettes réutilisables et l'arôme de certaines chips au vinaigre.|Mélange du vinaigre et du bicarbonate : ça mousse, le CO2 s'échappe et l'acétate reste dans l'eau.|
NaNO3|Nitrate de sodium|Salpêtre du Chili|s||HNO3 + NaOH → NaNO3 + H2O|Un engrais, longtemps extrait du désert d'Atacama.|Il s'est accumulé dans ce désert faute de pluie pour le dissoudre.|
KNO3|Nitrate de potassium|Salpêtre|s||HNO3 + KOH → KNO3 + H2O|Un engrais et un conservateur, connu depuis des siècles.|Il forme des dépôts blancs sur les murs humides des caves, grâce à des bactéries.|Favorise la combustion.
NH4Cl|Chlorure d'ammonium|Sel ammoniac|s||NH3 + HCl → NH4Cl|Il donne son goût aux réglisses salées des pays nordiques.|Quand les vapeurs d'ammoniac et d'acide chlorhydrique se croisent, une fumée blanche apparaît : ce sont ses cristaux.|
NH4NO3|Nitrate d'ammonium|Ammonitrate|s||NH3 + HNO3 → NH4NO3|Un des engrais azotés les plus utilisés.|L'industrie neutralise de l'acide nitrique avec de l'ammoniac.|Son stockage en grande quantité est dangereux.
KMnO4|Permanganate de potassium||s||HMnO4 + KOH → KMnO4 + H2O|Des cristaux presque noirs qui teignent l'eau en violet intense. C'est un désinfectant.|L'industrie oxyde du minerai de manganèse avec de la potasse, puis termine par électrolyse.|Oxydant, tache la peau.
CuSO4|Sulfate de cuivre|Bouillie bordelaise (avec de la chaux)|s||CuO + H2SO4 → CuSO4 + H2O|Hydraté, il forme de superbes cristaux bleus. Sans eau, il est blanc.|On dissout de l'oxyde de cuivre dans l'acide sulfurique. Il existe aussi à l'état de minéral, la chalcanthite.|Nocif, toxique pour la vie aquatique.
AgCl|Chlorure d'argent||s||AgNO3 + NaCl → AgCl + NaNO3|Un solide blanc qui noircit à la lumière.|Il précipite dès que des ions argent rencontrent du sel. C'est le test classique des chlorures.|
AgBr|Bromure d'argent||s||AgNO3 + KBr → AgBr + KNO3|Le grain sensible à la lumière des pellicules photo.|On mélange un sel d'argent et un bromure dans de la gélatine, à l'abri de la lumière.|
AgNO3|Nitrate d'argent|Pierre infernale|s||3Ag + 4HNO3 → 3AgNO3 + NO + 2H2O|Il cautérise les petites plaies et a permis les premières photos.|On dissout de l'argent dans l'acide nitrique.|Corrosif, tache la peau en noir.
#Oxydes et matériaux
SiO2|Dioxyde de silicium|Sable, quartz, verre|s|O=[Si]=O|Si + O2 → SiO2|Le sable et le quartz. Dans la réalité, c'est un réseau géant où chaque silicium touche quatre oxygènes, pas une petite molécule.|Il cristallise quand le magma refroidit, puis l'érosion en fait du sable. Fondu avec du carbonate de sodium et de la chaux, il devient du verre.|Sa poussière fine abîme les poumons.
Fe2O3|Oxyde de fer(III)|Rouille, hématite|s||4Fe + 3O2 → 2Fe2O3|Le rouge de la rouille, de l'ocre et de la planète Mars.|Le fer réagit lentement avec l'oxygène et l'humidité. La vraie rouille contient aussi de l'eau.|
Fe3O4|Tétraoxyde de trifer|Magnétite|s|[Fe]12O[Fe](O1)O[Fe]O2|3Fe + 2O2 → Fe3O4|La pierre d'aimant, utilisée dans les premières boussoles.|Elle cristallise dans les roches volcaniques. Des bactéries en fabriquent aussi de minuscules grains pour s'orienter.|
FeS2|Disulfure de fer|Pyrite, or des fous|s|[Fe]1SS1|4Fe + S8 → 4FeS2|Des cubes dorés qui ont trompé bien des chercheurs d'or.|Elle se forme dans des boues sans oxygène ou des eaux chaudes, quand fer et soufre se rencontrent.|
FeCl3|Chlorure de fer(III)|Perchlorure de fer|s||2Fe + 3Cl2 → 2FeCl3|Il grave le cuivre des circuits imprimés et clarifie les eaux usées.|On fait réagir du fer avec du chlore.|Corrosif.
Al2O3|Oxyde d'aluminium|Alumine, corindon|s||4Al + 3O2 → 2Al2O3|Presque aussi dur que le diamant. Avec un peu de chrome, c'est le rubis ; avec du fer et du titane, le saphir.|Une couche se forme en un instant sur tout aluminium et le protège. L'industrie le tire de la bauxite.|
TiO2|Dioxyde de titane|Blanc de titane|s||Ti + O2 → TiO2|Le pigment blanc des peintures et de nombreuses crèmes solaires.|On le trouve dans des sables minéraux (rutile), que l'on purifie.|
ZnO|Oxyde de zinc||s||2Zn + O2 → 2ZnO|Une poudre blanche, présente dans les crèmes pour bébé et solaires.|La vapeur de zinc brûle à l'air et donne une fumée blanche.|
ZnS|Sulfure de zinc|Blende|s||8Zn + S8 → 8ZnS|Le principal minerai de zinc. Il peut luire dans le noir.|Il cristallise dans les veines d'eaux chaudes souterraines.|
CuO|Oxyde de cuivre(II)||s||2Cu + O2 → 2CuO|La couche noire du cuivre chauffé.|Chauffe du cuivre à l'air : il noircit.|
Cu2O|Oxyde de cuivre(I)|Cuprite|s||4Cu + O2 → 2Cu2O|Un solide rouge, première étape du vieillissement du cuivre.|Il se forme lentement sur le cuivre à l'air, avant la patine verte.|
PbS|Sulfure de plomb|Galène|s||8Pb + S8 → 8PbS|Un minéral argenté en cubes, cristal des premières radios.|Il cristallise dans des eaux chaudes souterraines. C'est le premier minerai de plomb.|Toxique.
HgS|Sulfure de mercure|Cinabre, vermillon|s||8Hg + S8 → 8HgS|Un minéral rouge vif, longtemps broyé pour faire de la peinture.|Il se dépose près des volcans et des sources chaudes.|Toxique.
Cr2O3|Oxyde de chrome(III)|Vert de chrome|s||4Cr + 3O2 → 2Cr2O3|Un pigment vert très résistant.|Une couche invisible de cet oxyde protège l'acier inoxydable.|
MnO2|Oxyde de manganèse(IV)|Pyrolusite|s||Mn + O2 → MnO2|La poudre noire des piles, déjà utilisée à Lascaux.|C'est un minéral courant, qui se dépose dans les lacs et au fond des océans.|
SnO2|Oxyde d'étain(IV)|Cassitérite|s||Sn + O2 → SnO2|Le minerai d'étain, sans lequel il n'y aurait pas eu d'âge du bronze.|Il cristallise dans les granites, puis les rivières le concentrent.|
CdS|Sulfure de cadmium|Jaune de cadmium|s||8Cd + S8 → 8CdS|Le jaune éclatant de Monet et de Van Gogh.|On fait précipiter un sel de cadmium avec un sulfure.|Toxique.
CaC2|Carbure de calcium||s|[Ca]1C#C1|CaO + 3C → CaC2 + CO|Un solide gris qui, avec de l'eau, éclairait les lampes de mineurs.|On chauffe de la chaux et du charbon à 2 000 °C dans un four électrique.|Libère un gaz inflammable avec l'eau.
SiC|Carbure de silicium|Carborundum|s|[Si]=[C]|SiO2 + 3C → SiC + 2CO|Un matériau très dur : abrasifs, freins, électronique de puissance. C'est en réalité un réseau géant.|On chauffe du sable et du carbone. Il est rare sur Terre, mais présent dans des météorites.|
WC|Carbure de tungstène||s|[W]=[C]|W + C → WC|La pointe des forets et la bille de certains stylos.|On chauffe de la poudre de tungstène avec du carbone, vers 1 500 °C.|
GaAs|Arséniure de gallium||s|[Ga]#[As]|4Ga + As4 → 4GaAs|Un semi-conducteur rapide, dans les satellites et les téléphones.|Artificiel : on fait croître des cristaux très purs à partir des deux éléments fondus.|Contient de l'arsenic, toxique.
GaN|Nitrure de gallium||s|[Ga]#N|2Ga + 2NH3 → 2GaN + 3H2|Le matériau des LED bleues et blanches, récompensé par le Nobel 2014.|On dépose des couches de cristal en faisant réagir une vapeur de gallium et de l'ammoniac.|
UO2|Dioxyde d'uranium|Uraninite|s||U + O2 → UO2|Le combustible des centrales nucléaires.|On l'extrait de minerais, puis on le purifie et on le presse en pastilles.|Radioactif et toxique.
UF6|Hexafluorure d'uranium||s||U + 3F2 → UF6|Un composé qui passe directement de solide à gaz vers 56 °C.|Il est produit uniquement dans l'industrie du combustible nucléaire.|Radioactif, toxique et corrosif.
#Hydrocarbures
C2H6|Éthane||g|CC||Deux carbones liés, entourés d'hydrogène. Il accompagne le méthane dans le gaz naturel.|Il provient de la lente cuisson de matière vivante enfouie. Il en pleut sur Titan, une lune de Saturne.|Inflammable.
C3H8|Propane||g|CCC||Le gaz des bouteilles de barbecue et de certaines cuves de jardin.|On le sépare du gaz naturel et du pétrole lors du raffinage.|Inflammable.
C4H10|Butane||g|CCCC||Le gaz des briquets et des réchauds.|On le sépare du pétrole et du gaz naturel.|Inflammable.
C4H10|Isobutane|2-méthylpropane|g|CC(C)C||Les mêmes atomes que le butane, mais en étoile. C'est le gaz de beaucoup de réfrigérateurs.|On le trouve dans le gaz naturel, et les raffineries en fabriquent en réarrangeant du butane.|Inflammable.
C8H18|Octane||l|CCCCCCCC||Une chaîne de huit carbones présente dans l'essence. L'indice d'octane, lui, se réfère à un isomère ramifié, l'isooctane.|On le tire du pétrole par distillation.|Inflammable.
C2H4|Éthylène|Éthène|g|C=C|C2H6 → C2H4 + H2|L'hormone qui fait mûrir les fruits, et la brique du polyéthylène.|Une banane mûre en dégage. L'industrie casse des hydrocarbures avec de la vapeur, vers 850 °C.|Inflammable.
C3H6|Propène|Propylène|g|CC=C|C3H8 → C3H6 + H2|La brique du polypropylène : boîtes, tapis, pare-chocs.|Les raffineries le produisent en cassant de plus grosses molécules du pétrole.|Inflammable.
C3H6|Cyclopropane||g|C1CC1||Un triangle de carbones, très tendu. Il a servi d'anesthésique.|Artificiel : on referme une chaîne de trois carbones sur elle-même.|Inflammable.
C2H2|Acétylène|Éthyne|g|C#C|CaC2 + 2H2O → C2H2 + Ca(OH)2|Le gaz des chalumeaux : sa flamme dépasse 3 000 °C.|On verse de l'eau sur du carbure de calcium, ou on chauffe très fort du méthane.|Très inflammable.
C5H8|Isoprène||l|CC(=C)C=C||La brique du caoutchouc naturel.|Les arbres en dégagent par temps chaud. L'hévéa enchaîne des milliers de ces briques.|Inflammable.
C6H12|Cyclohexane||l|C1CCCCC1|C6H6 + 3H2 → C6H12|Un anneau en forme de chaise, à l'origine du nylon.|On ajoute de l'hydrogène au benzène.|Inflammable.
C6H6|Benzène||l|C1=CC=CC=C1|3C2H2 → C6H6|L'anneau le plus célèbre de la chimie. Ses électrons sont partagés sur tout le cycle.|Il est présent dans le pétrole, la fumée et les volcans.|Cancérogène.
C7H8|Toluène||l|CC1=CC=CC=C1||Un solvant de peintures et de colles.|On l'extrait du pétrole. Son nom vient du baume de Tolu, une résine d'arbre.|Nocif à respirer.
C8H8|Styrène||l|C=CC1=CC=CC=C1||La brique du polystyrène.|L'industrie le fabrique à partir de benzène et d'éthylène. La cannelle en contient des traces.|Nocif.
C10H8|Naphtalène|Naphtaline|s|C1=CC=C2C=CC=CC2=C1||L'odeur des anciennes boules antimites : deux anneaux soudés.|On l'extrait du goudron de houille.|Nocif.
C10H16|Limonène||l|CC1=CCC(CC1)C(=C)C||L'odeur de l'orange et du citron.|Les agrumes le fabriquent dans leur zeste. On le récupère en pressant les écorces.|
#Alcools, solvants et plastiques
CH3OH|Méthanol|Alcool à brûler (en partie)|l|CO|CO + 2H2 → CH3OH|Le plus simple des alcools.|On combine du monoxyde de carbone et de l'hydrogène. La fermentation en laisse aussi des traces.|Très toxique : il peut rendre aveugle.
C2H5OH|Éthanol|Alcool|l|CCO|C6H12O6 → 2C2H5OH + 2CO2|L'alcool des boissons, des gels désinfectants et des biocarburants.|Des levures mangent du sucre et rejettent de l'alcool et du CO2 : c'est la fermentation du vin, de la bière et du pain.|Inflammable, nocif pour la santé.
CH3OCH3|Éther diméthylique||g|COC|2CH3OH → CH3OCH3 + H2O|Les mêmes atomes que l'éthanol, mais l'oxygène est au milieu : c'est un gaz et non un liquide.|On retire de l'eau au méthanol. Il propulse des aérosols.|Inflammable.
C3H8O|Isopropanol|Alcool isopropylique|l|CC(O)C|C3H6 + H2O → C3H8O|Un nettoyant pour écrans et un désinfectant.|On ajoute de l'eau au propène.|Inflammable et toxique à avaler.
C2H6O2|Éthylène glycol|Antigel|l|OCCO|C2H4O + H2O → C2H6O2|Le liquide antigel des voitures.|L'industrie combine de l'oxyde d'éthylène et de l'eau.|Toxique malgré son goût sucré.
C3H8O3|Glycérol|Glycérine|l|OCC(O)CO||Un liquide épais et doux : savons, crèmes, sirops.|Il est libéré quand on transforme une graisse en savon. Toutes les graisses de ton corps en contiennent.|
CH2O|Formaldéhyde|Formol (dans l'eau)|g|C=O|2CH3OH + O2 → 2CH2O + 2H2O|Il conserve les tissus et sert à faire des colles à bois.|On oxyde du méthanol. Il s'en forme aussi dans la fumée et dans l'espace.|Cancérogène.
C2H4O|Acétaldéhyde|Éthanal|l|CC=O|2C2H5OH + O2 → 2C2H4O + 2H2O|Une des causes de la gueule de bois.|Ton foie transforme l'alcool en acétaldéhyde. Les fruits mûrs en contiennent un peu.|Nocif et inflammable.
C2H4O|Oxyde d'éthylène||g|C1CO1|2C2H4 + O2 → 2C2H4O|Un petit triangle très réactif, qui stérilise le matériel médical.|On oxyde de l'éthylène sur un catalyseur en argent.|Cancérogène et inflammable.
C3H6O|Acétone|Propanone|l|CC(=O)C|2C3H8O + O2 → 2C3H6O + 2H2O|Le dissolvant à ongles.|Ton corps en produit un peu quand il brûle des graisses. L'industrie la fabrique en même temps que le phénol.|Très inflammable.
C6H5OH|Phénol||s|OC1=CC=CC=C1||Un des premiers antiseptiques chirurgicaux, base de la bakélite.|L'industrie part du benzène et du propène.|Corrosif et toxique.
C4H8O2|Acétate d'éthyle||l|CCOC(=O)C|CH3COOH + C2H5OH → C4H8O2 + H2O|Une odeur fruitée de bonbon à la poire. Un solvant de vernis.|Un acide et un alcool se combinent en perdant de l'eau. Cela arrive aussi dans le vin.|Inflammable.
CHCl3|Chloroforme||l|ClC(Cl)Cl|CH4 + 3Cl2 → CHCl3 + 3HCl|Un ancien anesthésique, aujourd'hui un solvant.|On fait réagir du méthane et du chlore. Des algues en produisent aussi.|Toxique.
CCl4|Tétrachlorure de carbone||l|ClC(Cl)(Cl)Cl|CH4 + 4Cl2 → CCl4 + 4HCl|Un ancien détachant et liquide d'extincteur.|On remplace tous les hydrogènes du méthane par du chlore.|Toxique et nocif pour la couche d'ozone.
CCl2F2|Dichlorodifluorométhane|Fréon 12|g|ClC(Cl)(F)F|CCl4 + 2HF → CCl2F2 + 2HCl|L'ancien gaz des réfrigérateurs, qui a creusé le trou de la couche d'ozone.|Artificiel. Le protocole de Montréal de 1987 a organisé son abandon.|Détruit l'ozone.
C2H3Cl|Chlorure de vinyle||g|C=CCl|C2H2 + HCl → C2H3Cl|La brique du PVC : tuyaux, fenêtres, sols.|L'industrie combine de l'éthylène et du chlore.|Cancérogène.
C2F4|Tétrafluoroéthylène||g|FC(F)=C(F)F||La brique du Téflon des poêles antiadhésives.|Artificiel. Le Téflon a été découvert par hasard en 1938, au fond d'une bouteille de gaz.|Toxique et inflammable.
C2H6OS|Diméthylsulfoxyde|DMSO|l|CS(=O)C||Un solvant qui traverse la peau, utilisé pour conserver des cellules au froid.|C'est un dérivé de l'industrie du papier.|
CH3SH|Méthanethiol||g|CS|CH3OH + H2S → CH3SH + H2O|Une odeur de chou pourri, présente dans la mauvaise haleine.|Des bactéries le produisent en dégradant des protéines.|Toxique et inflammable.
#Le vivant, la cuisine et la santé
HCOOH|Acide formique||l|OC=O|CO + H2O → HCOOH|L'acide des fourmis, qui lui ont donné son nom.|Les fourmis et les orties en produisent. L'industrie combine monoxyde de carbone et eau, par étapes.|Corrosif.
CH3COOH|Acide acétique|Acide du vinaigre|l|CC(=O)O|C2H5OH + O2 → CH3COOH + H2O|Ce qui donne au vinaigre son goût et son odeur.|Des bactéries oxydent l'alcool du vin laissé à l'air. L'industrie combine du méthanol et du monoxyde de carbone.|Corrosif quand il est pur.
C2H2O4|Acide oxalique||s|OC(=O)C(=O)O||L'acide de la rhubarbe et de l'oseille. Il enlève la rouille.|Beaucoup de plantes le fabriquent. Avec du calcium, il forme certains calculs rénaux.|Toxique à forte dose.
C3H6O3|Acide lactique||l|CC(O)C(=O)O|C6H12O6 → 2C3H6O3|L'acide du yaourt et de la choucroute.|Des bactéries transforment le sucre du lait. Tes muscles en produisent aussi pendant un effort intense, sous forme de lactate.|
C6H8O7|Acide citrique||s|OC(=O)CC(O)(CC(=O)O)C(=O)O||Le goût acide du citron.|Les agrumes en regorgent, et chacune de tes cellules en utilise. L'industrie l'obtient avec un champignon nourri au sucre.|
C6H12O6|Glucose|Sucre du sang|s|OCC1OC(O)C(O)C(O)C1O|6CO2 + 6H2O → C6H12O6 + 6O2|Le carburant de tes cellules.|Les plantes l'assemblent avec du CO2, de l'eau et de la lumière : c'est la photosynthèse.|
C6H12O6|Fructose|Sucre des fruits|s|OCC1OC(O)(CO)C(O)C1O||Les mêmes atomes que le glucose, arrangés autrement, et un goût plus sucré.|Les fruits et le miel en contiennent. Les plantes le fabriquent à partir du glucose.|
C12H22O11|Saccharose|Sucre de table|s|OCC1OC(OC2(CO)OC(CO)C(O)C2O)C(O)C(O)C1O|2C6H12O6 → C12H22O11 + H2O|Le sucre en morceaux : un glucose lié à un fructose.|La canne et la betterave l'assemblent et le stockent. On le récupère en faisant cristalliser leur jus.|
C6H8O6|Acide ascorbique|Vitamine C|s|OCC(O)C1OC(=O)C(O)=C1O||La vitamine qui prévient le scorbut.|Les plantes et la plupart des animaux la fabriquent avec du glucose, mais pas les humains. L'industrie part aussi du glucose.|
CH4N2O|Urée||s|NC(=O)N|2NH3 + CO2 → CH4N2O + H2O|Un déchet éliminé dans l'urine, et l'engrais azoté le plus utilisé.|Ton foie la fabrique pour se débarrasser de l'ammoniac. En 1828, Wöhler l'a synthétisée au laboratoire, une première historique pour une molécule du vivant.|
C2H5NO2|Glycine||s|NCC(=O)O||Le plus petit des acides aminés, les briques des protéines.|Ton corps la fabrique. On en a trouvé dans des météorites et une comète.|
C3H7NO2|Alanine||s|CC(N)C(=O)O||Un acide aminé, présent dans presque toutes les protéines.|Tes muscles la fabriquent à partir du sucre.|
C5H5N5|Adénine||s|NC1=NC=NC2=C1N=CN2|5HCN → C5H5N5|La lettre A de l'ADN.|Tes cellules l'assemblent étape par étape. Elle peut aussi naître de cinq HCN, une piste sur l'origine de la vie.|
C8H10N4O2|Caféine||s|CN1C=NC2=C1C(=O)N(C)C(=O)N2C||Ce qui te réveille dans le café et le thé.|Le caféier la fabrique, en partie comme insecticide naturel. On la récupère en décaféinant le café.|
C7H8N4O2|Théobromine||s|CN1C=NC2=C1C(=O)NC(=O)N2C||Le stimulant doux du chocolat : la caféine avec un carbone en moins.|Le cacaoyer la fabrique dans ses fèves.|Toxique pour les chiens.
C10H14N2|Nicotine||l|CN1CCCC1C2=CN=CC=C2||La substance du tabac qui rend dépendant.|Le tabac la fabrique dans ses racines pour repousser les insectes.|Toxique et très addictive.
C8H11NO2|Dopamine||s|NCCC1=CC(O)=C(O)C=C1||Un messager du cerveau, lié à la motivation et au mouvement.|Tes neurones la fabriquent à partir d'un acide aminé, la tyrosine.|
C10H12N2O|Sérotonine||s|NCCC1=CNC2=CC=C(O)C=C12||Un messager lié à l'humeur, au sommeil et à la digestion.|Ton corps la fabrique à partir du tryptophane, surtout dans l'intestin.|
C7H6O2|Acide benzoïque||s|OC(=O)C1=CC=CC=C1||Un conservateur alimentaire (E210).|Des baies comme la canneberge en contiennent. L'industrie oxyde du toluène.|
C7H6O3|Acide salicylique||s|OC(=O)C1=CC=CC=C1O||Un traitement de l'acné et des verrues, ancêtre de l'aspirine.|Le saule et la reine-des-prés produisent des molécules voisines pour se défendre.|Irritant.
C9H8O4|Acide acétylsalicylique|Aspirine|s|CC(=O)OC1=CC=CC=C1C(=O)O||Un médicament contre la douleur et la fièvre, qui fluidifie aussi le sang.|Artificielle, mais inspirée du saule : on modifie l'acide salicylique pour qu'il irrite moins l'estomac.|Médicament : respecter les doses.
C8H9NO2|Paracétamol||s|CC(=O)NC1=CC=C(O)C=C1||Le médicament le plus courant contre la douleur et la fièvre.|Entièrement artificiel, fabriqué à partir de dérivés du phénol.|Dangereux pour le foie en cas de surdose.
C8H8O3|Vanilline||s|COC1=CC(C=O)=CC=C1O||L'arôme principal de la vanille.|Elle apparaît pendant l'affinage des gousses. La plupart de la vanilline vendue vient de l'industrie.|
C9H8O|Cinnamaldéhyde||l|O=CC=CC1=CC=CC=C1||Le goût et l'odeur de la cannelle.|Le cannelier le fabrique dans son écorce.|
C10H20O|Menthol||s|CC(C)C1CCC(C)CC1O||La sensation de froid de la menthe. Il trompe les capteurs de froid de ta peau.|La menthe poivrée le fabrique. On le fait cristalliser en refroidissant son huile.|
#Formes étonnantes
BF3|Trifluorure de bore||g|FB(F)F|2B + 3F2 → 2BF3|Un triangle parfaitement plat, utile comme catalyseur.|Artificiel : on fait réagir un composé du bore avec du fluorure d'hydrogène.|Toxique et corrosif.
PCl5|Pentachlorure de phosphore||s|ClP(Cl)(Cl)(Cl)Cl|P4 + 10Cl2 → 4PCl5|Cinq voisins autour du phosphore, en double pyramide.|Artificiel : on fait réagir du phosphore et un excès de chlore.|Toxique et corrosif.
SiCl4|Tétrachlorure de silicium||l|Cl[Si](Cl)(Cl)Cl|Si + 2Cl2 → SiCl4|Un liquide qui sert à fabriquer le verre ultra-pur des fibres optiques.|On fait passer du chlore sur du silicium chaud.|Corrosif.
XeF2|Difluorure de xénon||s|F[Xe]F|Xe + F2 → XeF2|La preuve qu'un gaz noble peut former des liaisons.|Artificiel : on chauffe ou on éclaire un mélange de xénon et de fluor.|Toxique et oxydant.
XeF4|Tétrafluorure de xénon||s|F[Xe](F)(F)F|Xe + 2F2 → XeF4|Un carré plat, forme très rare.|Artificiel, obtenu pour la première fois en 1962.|Toxique et oxydant.
`;
