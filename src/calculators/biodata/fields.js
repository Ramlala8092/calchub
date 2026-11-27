// Field definitions for the marriage biodata form. Each field has English and Hindi labels.
export const SECTIONS = [
  {
    id: "personal", en: "Personal Details", hi: "व्यक्तिगत विवरण",
    fields: [
      { k: "dob", en: "Date of Birth", hi: "जन्म तिथि", type: "date" },
      { k: "tob", en: "Time of Birth", hi: "जन्म समय", type: "time" },
      { k: "pob", en: "Place of Birth", hi: "जन्म स्थान" },
      { k: "height", en: "Height", hi: "ऊँचाई", ph: "e.g. 5 ft 8 in" },
      { k: "weight", en: "Weight", hi: "वजन", ph: "e.g. 70 kg" },
      { k: "complexion", en: "Complexion", hi: "रंग", opts: ["Very Fair", "Fair", "Wheatish", "Wheatish Brown", "Dark"] },
      { k: "blood", en: "Blood Group", hi: "रक्त समूह", opts: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
      { k: "marital", en: "Marital Status", hi: "वैवाहिक स्थिति", opts: ["Never Married", "Divorced", "Widowed", "Awaiting Divorce"] },
      { k: "religion", en: "Religion", hi: "धर्म", req: true },
      { k: "caste", en: "Caste", hi: "जाति" },
      { k: "subcaste", en: "Sub-caste", hi: "उप-जाति" },
      { k: "gotra", en: "Gotra", hi: "गोत्र" },
      { k: "manglik", en: "Manglik", hi: "मांगलिक", opts: ["No", "Yes", "Anshik (Partial)", "Don't know"] },
      { k: "rashi", en: "Rashi", hi: "राशि" },
      { k: "nakshatra", en: "Nakshatra", hi: "नक्षत्र" },
      { k: "tongue", en: "Mother Tongue", hi: "मातृभाषा" },
      { k: "diet", en: "Diet", hi: "भोजन", opts: ["Vegetarian", "Non-Vegetarian", "Eggetarian", "Jain", "Vegan"] },
    ],
  },
  {
    id: "edu", en: "Education & Career", hi: "शिक्षा एवं व्यवसाय",
    fields: [
      { k: "qual", en: "Education", hi: "शिक्षा", ph: "e.g. B.Tech (Computer Science)" },
      { k: "college", en: "College / University", hi: "कॉलेज / विश्वविद्यालय" },
      { k: "occ", en: "Occupation", hi: "व्यवसाय / पद", ph: "e.g. Software Engineer" },
      { k: "company", en: "Company / Organisation", hi: "कंपनी / संस्थान" },
      { k: "loc", en: "Work Location", hi: "कार्यस्थल" },
      { k: "income", en: "Annual Income", hi: "वार्षिक आय", ph: "e.g. ₹12 LPA" },
    ],
  },
  {
    id: "family", en: "Family Details", hi: "पारिवारिक विवरण",
    fields: [
      { k: "father", en: "Father's Name", hi: "पिता का नाम" },
      { k: "fatherOcc", en: "Father's Occupation", hi: "पिता का व्यवसाय" },
      { k: "mother", en: "Mother's Name", hi: "माता का नाम" },
      { k: "motherOcc", en: "Mother's Occupation", hi: "माता का व्यवसाय" },
      { k: "brothers", en: "Brothers", hi: "भाई", ph: "e.g. 1 (unmarried)" },
      { k: "sisters", en: "Sisters", hi: "बहन", ph: "e.g. 1 (married)" },
      { k: "famType", en: "Family Type", hi: "परिवार का प्रकार", opts: ["Joint", "Nuclear"] },
      { k: "famStatus", en: "Family Status", hi: "पारिवारिक स्थिति", opts: ["Middle Class", "Upper Middle Class", "Affluent"] },
      { k: "native", en: "Native Place", hi: "मूल निवास" },
      { k: "mama", en: "Maternal Uncle (Mama)", hi: "मामा" },
    ],
  },
  {
    id: "contact", en: "Contact Details", hi: "संपर्क विवरण",
    fields: [
      { k: "contactName", en: "Contact Person", hi: "संपर्क व्यक्ति", ph: "e.g. Father" },
      { k: "phone", en: "Mobile", hi: "मोबाइल" },
      { k: "altPhone", en: "Alternate Mobile", hi: "वैकल्पिक मोबाइल" },
      { k: "email", en: "Email", hi: "ईमेल" },
      { k: "address", en: "Address", hi: "पता", multi: true },
    ],
  },
];

export const EXTRA = [
  { k: "hobbies", en: "Hobbies & Interests", hi: "रुचियाँ" },
  { k: "about", en: "About Me", hi: "मेरे बारे में" },
  { k: "expect", en: "Partner Expectations", hi: "जीवनसाथी से अपेक्षाएँ" },
];

// Mandatory fields are always shown in the biodata and have no show/hide control.
export const MANDATORY = ["name", "religion"];

// Every blessing / heading line. Which ones are offered for a religion is decided in religions.jsx,
// so no religious text is ever hardcoded into the shared page components.
export const INVOCATIONS = [
  { k: "ganesh", label: "Shri Ganeshaya Namah", text: "॥ श्री गणेशाय नमः ॥" },
  { k: "om", label: "Om Namah Shivaya", text: "॥ ॐ नमः शिवाय ॥" },
  { k: "krishna", label: "Jai Shri Krishna", text: "॥ जय श्री कृष्णा ॥" },
  { k: "ram", label: "Jai Shri Ram", text: "॥ जय श्री राम ॥" },
  { k: "bismillah", label: "Bismillah (Arabic)", text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  { k: "bismillah-en", label: "Bismillah (English)", text: "In the name of Allah, the Most Gracious, the Most Merciful" },
  { k: "n786", label: "786", text: "786" },
  { k: "god", label: "God is Love", text: "God is Love" },
  { k: "grace", label: "By the Grace of God", text: "By the Grace of God" },
  { k: "bless", label: "With God's Blessings", text: "With God's Blessings" },
  { k: "onkar", label: "Ik Onkar", text: "ੴ" },
  { k: "satgur", label: "Ik Onkar Satgur Prasad", text: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥" },
  { k: "waheguru", label: "Waheguru Ji Ka Khalsa", text: "ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫ਼ਤਹਿ" },
  { k: "namo", label: "Namo Buddhaya", text: "नमो बुद्धाय" },
  { k: "buddham", label: "Buddham Saranam Gacchami", text: "बुद्धं शरणं गच्छामि" },
  { k: "mani", label: "Om Mani Padme Hum", text: "ॐ मणि पद्मे हूँ" },
  { k: "jinendra", label: "Jai Jinendra", text: "॥ जय जिनेन्द्र ॥" },
  { k: "arihant", label: "Namo Arihantanam", text: "॥ णमो अरिहंताणं ॥" },
  { k: "almighty", label: "With the Blessings of the Almighty", text: "With the Blessings of the Almighty" },
  { k: "none", label: "None", text: "" },
  { k: "custom", label: "Custom text", text: "" },
];

export const SAMPLE = {
  name: "Aarav Sharma", dob: "1996-08-14", tob: "06:30", pob: "Patna, Bihar", height: "5 ft 9 in", weight: "72 kg",
  complexion: "Fair", blood: "B+", marital: "Never Married", religion: "Hindu", caste: "", subcaste: "", gotra: "", manglik: "No",
  rashi: "", nakshatra: "", tongue: "Hindi", diet: "Vegetarian",
  qual: "B.Tech (Computer Science)", college: "NIT Patna", occ: "Software Engineer", company: "Leading IT company", loc: "Bengaluru", income: "₹14 LPA",
  father: "Mr. Rajesh Sharma", fatherOcc: "Retired Bank Manager", mother: "Mrs. Sunita Sharma", motherOcc: "Homemaker",
  brothers: "1 (unmarried)", sisters: "1 (married)", famType: "Nuclear", famStatus: "Upper Middle Class", native: "Patna, Bihar", mama: "",
  contactName: "Rajesh Sharma (Father)", phone: "+91 98765 43210", altPhone: "", email: "", address: "Boring Road, Patna, Bihar - 800001",
  hobbies: "Cricket, travelling, reading and cooking",
  about: "A well-settled, caring and family-oriented person who values honesty and respect.",
  expect: "Looking for an educated, understanding and well-cultured partner who values family.",
};

// neutral placeholder portrait so the preview looks complete before a photo is added
export const SAMPLE_PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#dbe4f0'/><stop offset='1' stop-color='#b9c6da'/></linearGradient></defs><rect width='300' height='400' fill='url(#g)'/><circle cx='150' cy='150' r='62' fill='#8fa0ba'/><path d='M30 400 C30 290 90 245 150 245 C210 245 270 290 270 400Z' fill='#8fa0ba'/></svg>`
  );
