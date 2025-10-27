// Indonesian Name Data by Region, Generation, and Type

export enum Region {
  ACEH = "aceh",
  BATAK = "batak", 
  MINANG = "minang",
  JAVA = "java",
  SUNDA = "sunda",
  BALI = "bali",
  MAKASSAR = "makassar",
  BUGIS = "bugis",
  AMBON = "ambon",
  PAPUA = "papua",
  GENERAL = "general" // For pan-Indonesian names
}

export enum Generation {
  BABY_BOOMER = "baby_boomer", // Born 1946-1964
  GEN_X = "gen_x",             // Born 1965-1980
  MILLENNIAL = "millennial",   // Born 1981-1996
  GEN_Z = "gen_z",             // Born 1997-2012
  GEN_ALPHA = "gen_alpha",     // Born 2013-present
  ANY = "any"                  // Any generation
}

export interface NameData {
  masculineFirstNames: Record<Generation, string[]>;
  feminineFirstNames: Record<Generation, string[]>;
  familyNames?: string[];      // Regular family names
  marga?: string[];            // Clan/marga specific to certain cultures
  prefixes?: string[];         // Titles/prefixes like "Putu" (Bali), "Teuku" (Aceh)
  patterns?: NamePattern[];    // Specific naming patterns for this region
}

export interface NamePattern {
  description: string;
  pattern: string;             // Pattern like "{prefix} {firstName} {marga}"
  probability: number;         // 0-100: probability this pattern is chosen
  generations?: Generation[];  // Optional: specific to certain generations
}

// Indonesian name data by region
export const INDONESIAN_NAMES: Record<Region, NameData> = {
  // Aceh names
  [Region.ACEH]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Teuku", "Abdullah", "Muhammad", "Ibrahim", "Ismail", "Amir"],
      [Generation.GEN_X]: ["Azhari", "Fauzi", "Saifullah", "Rizal", "Hamzah", "Ilyas"],
      [Generation.MILLENNIAL]: ["Faiz", "Zikri", "Irfan", "Iqbal", "Hafiz", "Aulia"],
      [Generation.GEN_Z]: ["Arif", "Raihan", "Fachri", "Danish", "Afdhal", "Nabil"],
      [Generation.GEN_ALPHA]: ["Abidzar", "Khalif", "Rayyan", "Zidan", "Alif", "Azzam"],
      [Generation.ANY]: ["Muhammad", "Ahmad", "Rizki", "Firdaus", "Zainal", "Husaini"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Cut", "Fatimah", "Aminah", "Halimah", "Nurhayati", "Siti"],
      [Generation.GEN_X]: ["Rahmah", "Maryam", "Faridah", "Zainab", "Nurhasanah", "Hafsah"],
      [Generation.MILLENNIAL]: ["Dara", "Fitri", "Sari", "Putri", "Intan", "Meutia"],
      [Generation.GEN_Z]: ["Salsabila", "Humaira", "Nayla", "Raisa", "Alisha", "Safira"],
      [Generation.GEN_ALPHA]: ["Aisyah", "Khanza", "Naira", "Zahra", "Alesha", "Qaisara"],
      [Generation.ANY]: ["Nur", "Fitria", "Rahmi", "Maulida", "Safira", "Raudhah"]
    },
    prefixes: ["Teuku", "Cut", "T.", "Pocut", "Tengku"],
    patterns: [
      { description: "Traditional Acehnese male name", pattern: "Teuku {firstName}", probability: 60, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Traditional Acehnese female name", pattern: "Cut {firstName}", probability: 60, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Modern Acehnese name", pattern: "{firstName}", probability: 80, generations: [Generation.GEN_Z, Generation.GEN_ALPHA] }
    ],
    familyNames: ["Daud", "Abubakar", "Ali", "Umar", "Hasan", "Nurdin", "Mahmud"]
  },
  
  // Batak names with marga
  [Region.BATAK]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Hasudungan", "Parlindungan", "Mangasi", "Maratua", "Bontor", "Parulian"],
      [Generation.GEN_X]: ["Samuel", "Timbul", "Daniel", "Poltak", "Marthinus", "Sarman"],
      [Generation.MILLENNIAL]: ["Effendi", "Pandapotan", "Ricardo", "Roy", "Bona", "Leonardo"],
      [Generation.GEN_Z]: ["Kevin", "Jason", "Jonathan", "Rafael", "Christian", "Gabriel"],
      [Generation.GEN_ALPHA]: ["Ezra", "Ethan", "Nathan", "Owen", "Caleb", "Isaac"],
      [Generation.ANY]: ["Lambok", "Tulus", "Posma", "Hotman", "Edward", "Jonatan"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Tiurma", "Romauli", "Hotnida", "Mariati", "Nurmala", "Minar"],
      [Generation.GEN_X]: ["Dumaria", "Berlian", "Rosmaida", "Saulina", "Tiominar", "Risna"],
      [Generation.MILLENNIAL]: ["Febriana", "Lestari", "Yohana", "Christine", "Meryanti", "Jessica"],
      [Generation.GEN_Z]: ["Gracia", "Angeline", "Patricia", "Michelle", "Angela", "Debora"],
      [Generation.GEN_ALPHA]: ["Emmanuela", "Abigail", "Keisha", "Naomi", "Evelyn", "Priscilla"],
      [Generation.ANY]: ["Samaria", "Rolasta", "Debora", "Sarma", "Laura", "Kristin"]
    },
    // Batak marga (clan names)
    marga: [
      "Simbolon", "Sitorus", "Sihotang", "Panjaitan", "Hutapea", "Siburian", 
      "Siagian", "Sihombing", "Simanjuntak", "Situmorang", "Napitupulu", 
      "Tambunan", "Sinaga", "Pakpahan", "Nainggolan", "Manurung", "Pardede"
    ],
    patterns: [
      { description: "Traditional Batak name", pattern: "{firstName} {marga}", probability: 95 }
    ]
  },
  
  // Minang names
  [Region.MINANG]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Syahrul", "Bustamam", "Zulkifli", "Darwis", "Azwar", "Nurdin"],
      [Generation.GEN_X]: ["Dedi", "Fauzi", "Haris", "Irwan", "Masri", "Yusuf"],
      [Generation.MILLENNIAL]: ["Jefri", "Aidil", "Randa", "Fadhil", "Aufa", "Ilham"],
      [Generation.GEN_Z]: ["Farhan", "Dzaki", "Agim", "Luthfi", "Fakhri", "Rafi"],
      [Generation.GEN_ALPHA]: ["Akram", "Khairan", "Adzka", "Azzam", "Syauqi", "Fatih"],
      [Generation.ANY]: ["Rizal", "Zikri", "Ridwan", "Bachtiar", "Zulham", "Afif"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Rahma", "Yusra", "Fatimah", "Nurlaili", "Rosna", "Kartini"],
      [Generation.GEN_X]: ["Ermawati", "Yulianti", "Dessy", "Rina", "Nini", "Desi"],
      [Generation.MILLENNIAL]: ["Rahmadina", "Aini", "Rahmi", "Suci", "Mardiana", "Elfira"],
      [Generation.GEN_Z]: ["Annisa", "Nayla", "Sabrina", "Tasya", "Nabila", "Azizah"],
      [Generation.GEN_ALPHA]: ["Afifah", "Khansa", "Nadia", "Nazwa", "Aliya", "Kayla"],
      [Generation.ANY]: ["Nisa", "Rahma", "Fitria", "Suci", "Azizah", "Zahra"]
    },
    familyNames: ["Chaniago", "Tanjung", "Koto", "Lubis", "Nasution", "Sikumbang", "Piliang"],
    patterns: [
      { description: "Traditional Minang name", pattern: "{firstName}", probability: 70 },
      { description: "Modern Minang name with family name", pattern: "{firstName} {familyName}", probability: 30, generations: [Generation.GEN_Z, Generation.GEN_ALPHA] }
    ]
  },
  
  // Javanese names
  [Region.JAVA]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Slamet", "Sutrisno", "Pramono", "Wahyudi", "Sudirman", "Prawoto"],
      [Generation.GEN_X]: ["Bambang", "Heru", "Agus", "Wawan", "Dedy", "Budi"],
      [Generation.MILLENNIAL]: ["Eko", "Dwi", "Tri", "Surya", "Aditya", "Cahyo"],
      [Generation.GEN_Z]: ["Rama", "Daffa", "Bagas", "Bagus", "Satria", "Galih"],
      [Generation.GEN_ALPHA]: ["Raditya", "Kiano", "Alvaro", "Darren", "Ibrahim", "Mika"],
      [Generation.ANY]: ["Joko", "Yanto", "Widodo", "Irawan", "Santoso", "Prabowo"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Surati", "Murtini", "Suwarti", "Lastri", "Sumini", "Darmi"],
      [Generation.GEN_X]: ["Endang", "Wulan", "Yanti", "Dewi", "Murti", "Lestari"],
      [Generation.MILLENNIAL]: ["Ratna", "Dian", "Ayu", "Widi", "Retno", "Laras"],
      [Generation.GEN_Z]: ["Dinda", "Kinanti", "Kusuma", "Sinta", "Arum", "Sekar"],
      [Generation.GEN_ALPHA]: ["Bilqis", "Shakila", "Keiko", "Callista", "Calya", "Ayra"],
      [Generation.ANY]: ["Rani", "Astuti", "Sri", "Indah", "Wulandari", "Ningsih"]
    },
    patterns: [
      { description: "Traditional single name", pattern: "{firstName}", probability: 60, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Double Javanese name", pattern: "{firstName} {firstName}", probability: 40 }
    ]
  },
  
  // Sundanese names
  [Region.SUNDA]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Asep", "Dadan", "Eman", "Ujang", "Maman", "Usep"],
      [Generation.GEN_X]: ["Wawan", "Cecep", "Dadang", "Dedi", "Engkus", "Iwan"],
      [Generation.MILLENNIAL]: ["Aldi", "Reza", "Deni", "Hadi", "Rendi", "Rizky"],
      [Generation.GEN_Z]: ["Faisal", "Iqbal", "Rifky", "Hilman", "Irfan", "Fahmi"],
      [Generation.GEN_ALPHA]: ["Arkan", "Fawwaz", "Rasya", "Ghifari", "Khalif", "Rayhan"],
      [Generation.ANY]: ["Agus", "Dede", "Yayan", "Yusuf", "Hendri", "Ahmad"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Imas", "Neneng", "Cicih", "Nenah", "Euis", "Tati"],
      [Generation.GEN_X]: ["Yani", "Wati", "Dede", "Entin", "Susi", "Yuli"],
      [Generation.MILLENNIAL]: ["Lia", "Sari", "Hani", "Tria", "Pipit", "Rina"],
      [Generation.GEN_Z]: ["Aisyah", "Salma", "Nadira", "Anisa", "Hana", "Siti"],
      [Generation.GEN_ALPHA]: ["Marwah", "Alesha", "Kayla", "Safira", "Naira", "Azahra"],
      [Generation.ANY]: ["Fitri", "Rani", "Sari", "Tia", "Tini", "Rini"]
    },
    familyNames: ["Sunandar", "Wangsadirja", "Kuswantoro", "Widjaja", "Kosasih", "Suparman"],
    patterns: [
      { description: "Traditional Sundanese name", pattern: "{firstName}", probability: 50, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Modern Sundanese name", pattern: "{firstName} {familyName}", probability: 30, generations: [Generation.MILLENNIAL, Generation.GEN_Z, Generation.GEN_ALPHA] },
      { description: "Double Sundanese name", pattern: "{firstName} {firstName}", probability: 20 }
    ]
  },
  
  // Bali names with traditional prefixes
  [Region.BALI]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Wayan", "Made", "Nyoman", "Ketut", "Putu", "Komang"],
      [Generation.GEN_X]: ["Gede", "Agung", "Ngurah", "Wira", "Bagus", "Dewa"],
      [Generation.MILLENNIAL]: ["Pande", "Surya", "Dharma", "Krishna", "Arya", "Aditya"],
      [Generation.GEN_Z]: ["Eka", "Adit", "Bima", "Darma", "Gana", "Yudha"],
      [Generation.GEN_ALPHA]: ["Davin", "Arjuna", "Satya", "Mantra", "Arsha", "Dipa"],
      [Generation.ANY]: ["Nengah", "Purnama", "Sukadana", "Sudana", "Ardana", "Yasa"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Wayan", "Made", "Nyoman", "Ketut", "Putu", "Komang"],
      [Generation.GEN_X]: ["Dewi", "Sri", "Ayu", "Suartini", "Eka", "Rai"],
      [Generation.MILLENNIAL]: ["Diah", "Ratih", "Putri", "Ayu", "Laksmi", "Puspita"],
      [Generation.GEN_Z]: ["Devi", "Indira", "Cantika", "Pradnya", "Maya", "Tari"],
      [Generation.GEN_ALPHA]: ["Saraswati", "Kirana", "Dara", "Lalita", "Gayatri", "Indah"],
      [Generation.ANY]: ["Dayu", "Sukma", "Sudiartini", "Bulan", "Sinta", "Widya"]
    },
    prefixes: ["I", "Ni", "Ida Bagus", "Ida Ayu", "Cokorda", "Anak Agung", "Gusti"],
    patterns: [
      { description: "Traditional Balinese male name", pattern: "I {masculineFirstName}", probability: 40 },
      { description: "Traditional Balinese female name", pattern: "Ni {feminineFirstName}", probability: 40 },
      { description: "Noble Balinese male name", pattern: "Anak Agung {masculineFirstName}", probability: 10 },
      { description: "Noble Balinese female name", pattern: "Ida Ayu {feminineFirstName}", probability: 10 },
      { description: "Birth order name", pattern: "{firstName}", probability: 80 }
    ]
  },
  
  // Makassar/South Sulawesi names
  [Region.MAKASSAR]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Daeng", "Karaeng", "Dg.", "Baso", "Ambo", "Andi"],
      [Generation.GEN_X]: ["Syamsul", "Syarifuddin", "Baharuddin", "Rusdi", "Hasbi", "Asri"],
      [Generation.MILLENNIAL]: ["Firman", "Wahyu", "Anwar", "Ilham", "Akbar", "Ridho"],
      [Generation.GEN_Z]: ["Alfian", "Fachri", "Rezky", "Muh", "Fikri", "Fadli"],
      [Generation.GEN_ALPHA]: ["Abidzar", "Zaidan", "Khairi", "Nafiz", "Alif", "Ghazi"],
      [Generation.ANY]: ["Syam", "Syahrul", "Asmar", "Basri", "Idris", "Saleh"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Daeng", "Besse", "Indo", "Sitti", "Andi", "Puang"],
      [Generation.GEN_X]: ["Rahmatia", "Hasna", "Ramlah", "Masita", "Rosmini", "Jumriah"],
      [Generation.MILLENNIAL]: ["Nur", "Wiwik", "Tenri", "Inna", "Risma", "Hasrah"],
      [Generation.GEN_Z]: ["Nurul", "Putri", "Nabila", "Fadillah", "Dwi", "Astrid"],
      [Generation.GEN_ALPHA]: ["Alisha", "Aqilah", "Syarifah", "Ayesha", "Zahira", "Nailah"],
      [Generation.ANY]: ["Besse", "Andi", "Tenri", "Siti", "Hajar", "Rini"]
    },
    prefixes: ["Daeng", "Karaeng", "Andi", "Puang", "Besse"],
    patterns: [
      { description: "Traditional Makassar male name", pattern: "{prefix} {firstName}", probability: 60, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Traditional Makassar female name", pattern: "{prefix} {firstName}", probability: 60, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Modern Makassar name", pattern: "{firstName}", probability: 40, generations: [Generation.MILLENNIAL, Generation.GEN_Z, Generation.GEN_ALPHA] }
    ],
    familyNames: ["Mallawa", "Mappangara", "Mattulada", "Palallo", "Paddupai", "Mannaungi"]
  },
  
  // Bugis names
  [Region.BUGIS]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["La", "Ambo", "Puang", "Andi", "Lamaddukelleng", "Datu"],
      [Generation.GEN_X]: ["Mappangara", "Kahar", "Lawi", "Burhanuddin", "Sudirman", "Bachtiar"],
      [Generation.MILLENNIAL]: ["Firman", "Aswar", "Ikram", "Idham", "Syamsuddin", "Taufik"],
      [Generation.GEN_Z]: ["Akmal", "Zulkarnain", "Fadil", "Alif", "Rezaldi", "Bahri"],
      [Generation.GEN_ALPHA]: ["Athar", "Zhafran", "Raihan", "Dzaky", "Aqil", "Rifqi"],
      [Generation.ANY]: ["Andi", "Amri", "Wahid", "Resky", "Ruslan", "Akbar"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["We", "Puang", "Andi", "Indo", "Sitti", "Besse"],
      [Generation.GEN_X]: ["Tenri", "Ros", "Mardiana", "Sunarti", "Hasna", "Rabiah"],
      [Generation.MILLENNIAL]: ["Eka", "Astrid", "Nurul", "Anggun", "Ipah", "Indri"],
      [Generation.GEN_Z]: ["Dian", "Reski", "Indah", "Dwi", "Kiki", "Putri"],
      [Generation.GEN_ALPHA]: ["Keisha", "Aqila", "Nailah", "Azkia", "Talita", "Dhiya"],
      [Generation.ANY]: ["Besse", "Andi", "Tenri", "Siti", "Ros", "Ayu"]
    },
    prefixes: ["La", "We", "Andi", "Besse", "Puang", "Datu"],
    patterns: [
      { description: "Traditional Bugis male name", pattern: "La {firstName}", probability: 40, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Traditional Bugis female name", pattern: "We {firstName}", probability: 40, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Noble Bugis name", pattern: "Andi {firstName}", probability: 30 },
      { description: "Modern Bugis name", pattern: "{firstName}", probability: 30, generations: [Generation.MILLENNIAL, Generation.GEN_Z, Generation.GEN_ALPHA] }
    ],
    familyNames: ["Mappangara", "Petta", "Matinroe", "Mangkau", "Palettei", "Lamaddukelleng"]
  },
  
  // Ambon/Maluku names
  [Region.AMBON]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Dominggus", "Melkianus", "Nikodemus", "Balthasar", "Frans", "Karel"],
      [Generation.GEN_X]: ["Izaak", "Rafael", "Andreas", "Kornelius", "Oktovianus", "Yesaya"],
      [Generation.MILLENNIAL]: ["Richard", "Rocky", "Steven", "Wilson", "Maxwell", "Julian"],
      [Generation.GEN_Z]: ["Calvin", "Marvin", "Axel", "Kevin", "Bryan", "Justin"],
      [Generation.GEN_ALPHA]: ["Jayden", "Xavier", "Dylan", "Denver", "Ezra", "Xander"],
      [Generation.ANY]: ["Elias", "Darius", "Mario", "Yance", "Michel", "Johan"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Margaretha", "Agustina", "Wilhelmina", "Yohanna", "Adriana", "Beatrix"],
      [Generation.GEN_X]: ["Juliana", "Susana", "Fransina", "Debora", "Frida", "Luisa"],
      [Generation.MILLENNIAL]: ["Natalia", "Cynthia", "Priscilla", "Nancy", "Valerie", "Melanie"],
      [Generation.GEN_Z]: ["Clarice", "Jessica", "Vanessa", "Meylan", "Sharon", "Chelsea"],
      [Generation.GEN_ALPHA]: ["Queenie", "Zivanna", "Cheryl", "Kylie", "Fiona", "Olivia"],
      [Generation.ANY]: ["Martha", "Grace", "Nathalie", "Elizabeth", "Leoni", "Thalia"]
    },
    familyNames: ["Manuputty", "Latuconsina", "Wattimena", "Pattipeilohy", "Lekatompessy", "Waas", "Tupamahu"],
    patterns: [
      { description: "Ambonese Christian name", pattern: "{firstName} {familyName}", probability: 90 },
      { description: "Ambonese Muslim name", pattern: "{firstName} {familyName}", probability: 90 }
    ]
  },
  
  // Papua names
  [Region.PAPUA]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Wendi", "Meki", "Boas", "Simson", "Hosea", "Yance"],
      [Generation.GEN_X]: ["Yustus", "Neles", "Fredrik", "Ones", "Yosafat", "Markus"],
      [Generation.MILLENNIAL]: ["Yesaya", "Penias", "Septi", "Melki", "Alexander", "Fredy"],
      [Generation.GEN_Z]: ["Petrus", "Yohanes", "Steven", "David", "Michael", "Rico"],
      [Generation.GEN_ALPHA]: ["Ethan", "Noah", "Elijah", "Aaron", "Samuel", "Brandon"],
      [Generation.ANY]: ["Naftali", "Alexander", "Silas", "Moses", "Ricky", "Dion"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Naomi", "Tabita", "Debora", "Yuliana", "Dortea", "Yosefa"],
      [Generation.GEN_X]: ["Orpa", "Ruth", "Ester", "Marta", "Yohana", "Marta"],
      [Generation.MILLENNIAL]: ["Trifena", "Fince", "Herlina", "Helena", "Novita", "Fransiska"],
      [Generation.GEN_Z]: ["Merlin", "Aprilia", "Gloria", "Kristin", "Joice", "Febrina"],
      [Generation.GEN_ALPHA]: ["Jasmine", "Abigail", "Leah", "Rachel", "Victoria", "Hannah"],
      [Generation.ANY]: ["Sarah", "Angela", "Fanny", "Melanie", "Priscilla", "Rachel"]
    },
    familyNames: ["Wenda", "Kogoya", "Magai", "Tabuni", "Wanimbo", "Enumbi", "Wally", "Karma"],
    patterns: [
      { description: "Traditional Papuan name", pattern: "{firstName}", probability: 30, generations: [Generation.BABY_BOOMER] },
      { description: "Modern Papuan name", pattern: "{firstName} {familyName}", probability: 70 }
    ]
  },
  
  // General Indonesian names not tied to specific ethnicity
  [Region.GENERAL]: {
    masculineFirstNames: {
      [Generation.BABY_BOOMER]: ["Budi", "Agus", "Suparman", "Joko", "Bambang", "Sumanto"],
      [Generation.GEN_X]: ["Heri", "Arief", "Andi", "Dedi", "Wawan", "Hendri"],
      [Generation.MILLENNIAL]: ["Eko", "Rizki", "Aditya", "Reza", "Surya", "Bayu"],
      [Generation.GEN_Z]: ["Rizki", "Akbar", "Dimas", "Rama", "Fajar", "Satria"],
      [Generation.GEN_ALPHA]: ["Rafi", "Rafif", "Ibrahim", "Khalif", "Arkhan", "Zafran"],
      [Generation.ANY]: ["Agung", "Yusuf", "Ahmad", "Rizal", "Muhammad", "Adi"]
    },
    feminineFirstNames: {
      [Generation.BABY_BOOMER]: ["Sri", "Siti", "Endang", "Hartini", "Sumiyati", "Suratmi"],
      [Generation.GEN_X]: ["Dewi", "Yanti", "Wati", "Lestari", "Tuti", "Tutik"],
      [Generation.MILLENNIAL]: ["Dian", "Ayu", "Indah", "Putri", "Ratna", "Sari"],
      [Generation.GEN_Z]: ["Anisa", "Fitri", "Dinda", "Salsabila", "Nabila", "Zahra"],
      [Generation.GEN_ALPHA]: ["Aisha", "Khanza", "Nayla", "Naira", "Alesha", "Kayla"],
      [Generation.ANY]: ["Nia", "Rina", "Lina", "Maya", "Wulan", "Sekar"]
    },
    familyNames: [
      "Wijaya", "Susanto", "Hidayat", "Nugroho", "Saputra", "Kusuma", 
      "Hartono", "Budiman", "Cahyono", "Effendi", "Gunawan", "Hakim"
    ],
    patterns: [
      { description: "Single name", pattern: "{firstName}", probability: 30, generations: [Generation.BABY_BOOMER, Generation.GEN_X] },
      { description: "Modern name with surname", pattern: "{firstName} {familyName}", probability: 40, generations: [Generation.MILLENNIAL, Generation.GEN_Z, Generation.GEN_ALPHA] },
      { description: "Double first name", pattern: "{firstName} {firstName}", probability: 30 }
    ]
  }
};