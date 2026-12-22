// SEO landing pages for the Marriage Biodata Maker.
// Pure data (no JSX) so the build-time prerender script can read it too.
// Each page reuses the same tool but has its own URL, title, text and FAQs.
import { biodataLandingExtra } from "./biodataLandingExtra.js";

const common = {
  badge: "FREE MARRIAGE BIODATA MAKER",
};

export const biodataLanding = [
  {
    slug: "hindu-marriage-biodata-maker",
    religionKey: "hindu",
    title: "Hindu Marriage Biodata Maker – Free, With Photo | CalcHub",
    description:
      "Make a Hindu marriage biodata online for free. Ganesh ji / Om heading, kundli details, gotra, rashi, 40+ templates, Hindi & English, PDF download, no watermark.",
    h1: "Hindu Marriage Biodata Maker (Free, No Watermark)",
    subtitle:
      "Create a Hindu marriage biodata with Ganesh ji or Om heading, gotra, rashi, nakshatra and manglik details. Pick a template, add a photo and download a print-ready PDF in English or Hindi.",
    about: [
      { title: "Hindu biodata me kya-kya likhe", body: "Name, date and time of birth, place of birth, height, complexion, education, job and income, gotra, rashi, nakshatra, manglik status, father and mother details, siblings and contact number. Many families also add a line about expectations from the partner." },
      { title: "Heading and designs for Hindu families", body: "Choose Shri Ganeshaya Namah, Om, Shri Krishna or Shri Ram as the heading, or remove it. The golden floral and traditional templates are made for Hindu biodata, and you can switch to any other design any time." },
      { title: "हिन्दी में बायोडाटा", body: "भाषा को हिन्दी करने पर सभी शीर्षक हिन्दी में बदल जाते हैं। आप अपनी जानकारी भी हिन्दी में टाइप कर सकते हैं और पूरा बायोडाटा हिन्दी में डाउनलोड कर सकते हैं।" },
    ],
    faqs: [
      { q: "Hindu marriage biodata me gotra aur rashi likhna zaruri hai?", a: "Zaruri nahi hai, lekin kai Hindu families kundli milan ke liye gotra, rashi, nakshatra aur manglik details dekhti hain. Isliye inhe likhna better rehta hai. Jo detail nahi dena chahte use hide kar sakte ho." },
      { q: "Can I use Ganesh ji or Om at the top of the biodata?", a: "Yes. Select Hindu as the religion and the heading is set to Shri Ganeshaya Namah by default. You can change it to Om, Shri Krishna or Shri Ram, or remove it completely." },
      { q: "Is this Hindu biodata maker really free?", a: "Yes. It is free, needs no signup and adds no watermark to your PDF or image." },
      { q: "Can I make the Hindu biodata in Hindi?", a: "Yes. Switch the language to Hindi and all headings change to Hindi. Type your answers in Hindi to get a full Hindi biodata." },
      { q: "Will the biodata fit on one page?", a: "Yes. The text size adjusts automatically so everything fits one A4 page. Remove optional fields to keep the text larger." },
      { q: "Is my photo uploaded to a server?", a: "No. Everything is made inside your browser and saved only on your own device." },
    ],
  },
  {
    slug: "muslim-marriage-biodata-maker",
    religionKey: "muslim",
    title: "Muslim Marriage Biodata Maker – Free Nikah Biodata | CalcHub",
    description:
      "Create a Muslim marriage biodata (nikah biodata) online for free. Bismillah heading, family details, 40+ templates, English & Hindi, PDF download without watermark.",
    h1: "Muslim Marriage Biodata Maker (Free Nikah Biodata)",
    subtitle:
      "Make a clean Muslim marriage biodata with a Bismillah or 786 heading, family details, education and job information. Download as PDF or image, free and without a watermark.",
    about: [
      { title: "What to include in a nikah biodata", body: "Full name, date of birth, height, education, occupation, sect or community, family background, father and mother details, brothers and sisters, residence and contact details. A short note on what you expect from a partner is useful too." },
      { title: "Bismillah heading and templates", body: "Pick Bismillah in Arabic, Bismillah in English, or 786 as the heading, or leave it out. The emerald Islamic template is selected by default for Muslim biodata and you can change it to any other design." },
      { title: "Private and free", body: "Your photo and details stay in your browser. Nothing is uploaded, and there is no watermark or login." },
    ],
    faqs: [
      { q: "Can I add Bismillah at the top of my biodata?", a: "Yes. Select Muslim as the religion and the Bismillah heading is applied by default. You can switch to Bismillah in English or 786, or remove the heading." },
      { q: "Is this Muslim marriage biodata maker free?", a: "Yes. It is free to use, needs no signup and does not put a watermark on the PDF or image." },
      { q: "What details are usually written in a Muslim marriage biodata?", a: "Name, age, height, education, job, sect, family details, siblings, address and contact number. Add any detail your family finds important and hide the rest." },
      { q: "Can I make it in Hindi?", a: "Yes. Switch the language to Hindi and the labels change to Hindi. You can type your details in Hindi too." },
      { q: "In which format can I download the biodata?", a: "As a print-ready A4 PDF or a PNG image that you can share on WhatsApp. You can also print it directly." },
      { q: "Is my photo safe?", a: "Your photo is not uploaded anywhere. It is used only inside your browser to build the page." },
    ],
  },
  {
    slug: "christian-marriage-biodata-maker",
    religionKey: "christian",
    title: "Christian Marriage Biodata Maker – Free PDF | CalcHub",
    description:
      "Make a Christian marriage biodata online for free. Simple elegant templates, optional blessing line, English & Hindi, photo support and PDF download with no watermark.",
    h1: "Christian Marriage Biodata Maker (Free)",
    subtitle:
      "Create a Christian marriage biodata with an optional blessing line, your photo and all personal and family details. Pick a design, preview it live and download a free PDF.",
    about: [
      { title: "Details for a Christian biodata", body: "Name, date of birth, height, denomination or church, education, job, family details, siblings, address and contact details. Add a short note about yourself and the kind of partner you hope to meet." },
      { title: "Optional blessing line", body: "Choose a short blessing such as God is Love or By the grace of God, or leave the heading empty. The olive Christian template is chosen by default and every other design is available too." },
      { title: "Free, no watermark", body: "The biodata is made in your browser. There is no signup, no watermark and no charge for the PDF or image." },
    ],
    faqs: [
      { q: "Is this Christian biodata maker free?", a: "Yes. It is free, needs no login and gives a PDF without any watermark." },
      { q: "Can I add a Bible verse or blessing?", a: "You can pick a short blessing line from the list or write your own custom heading in the Template tab." },
      { q: "Can I add more than one photo?", a: "Yes. Besides the main photo you can add one or two extra pictures at the bottom, for example a family photo." },
      { q: "Can I download the biodata as an image?", a: "Yes. Download a print-ready PDF or save a PNG image to share on WhatsApp." },
      { q: "Does it work on mobile?", a: "Yes. The tool works on phones, tablets and computers." },
      { q: "Can I hide details I do not want to share?", a: "Yes. Every optional field has a hide button, and hidden fields do not appear in the PDF, image or print." },
    ],
  },
  {
    slug: "sikh-marriage-biodata-maker",
    religionKey: "sikh",
    title: "Sikh Marriage Biodata Maker – Free Punjabi Biodata | CalcHub",
    description:
      "Create a Sikh marriage biodata online for free. Ik Onkar or Waheguru heading, family details, kesari templates, English & Hindi, PDF download without watermark.",
    h1: "Sikh Marriage Biodata Maker (Free)",
    subtitle:
      "Make a Sikh marriage biodata with an Ik Onkar or Waheguru heading, family details and photo. Choose a kesari-style template and download your biodata as a free PDF.",
    about: [
      { title: "What to write in a Sikh biodata", body: "Name, date of birth, height, education, job, gotra or caste if your family uses it, amritdhari or keshdhari status, father and mother details, siblings, address and contact number." },
      { title: "Ik Onkar and Waheguru headings", body: "Pick Ik Onkar, Satgur Prasad or Waheguru ji as the heading, add the Ik Onkar symbol, or leave it blank. The kesari Sikh template is selected by default." },
      { title: "Free and private", body: "Your details stay on your device. The PDF has no watermark and there is no signup." },
    ],
    faqs: [
      { q: "Can I add Ik Onkar to my biodata?", a: "Yes. Select Sikh as the religion and choose the Ik Onkar symbol or a heading such as Waheguru ji from the Template tab." },
      { q: "Is the Sikh biodata maker free?", a: "Yes. It is completely free, with no watermark and no login." },
      { q: "Can I write my details in Hindi?", a: "Yes. Switch the language to Hindi and type your answers in Hindi." },
      { q: "Can I skip fields like caste or income?", a: "Yes. Clear or hide any optional field and it will not appear in the final biodata." },
      { q: "How do I save the biodata?", a: "Download it as a PDF or PNG image, or print it directly from the page." },
      { q: "Will it fit one A4 page?", a: "Yes. The text size adjusts automatically to fit a single page." },
    ],
  },
  {
    slug: "jain-marriage-biodata-maker",
    religionKey: "jain",
    title: "Jain Marriage Biodata Maker – Free, Hindi & English | CalcHub",
    description:
      "Make a Jain marriage biodata online for free. Jai Jinendra heading, gotra and family details, saffron template, Hindi & English, PDF download with no watermark.",
    h1: "Jain Marriage Biodata Maker (Free)",
    subtitle:
      "Create a Jain marriage biodata with a Jai Jinendra heading, sect, gotra and family details. Add a photo, pick a template and download a free PDF in English or Hindi.",
    about: [
      { title: "Details for a Jain biodata", body: "Name, date of birth, height, education, job, sect such as Digambar or Shwetambar, gotra, family details, siblings, address and contact number. Mention food habits if your family wants to." },
      { title: "Jai Jinendra heading", body: "Choose Jai Jinendra or Arihant as the heading, or leave it out. The saffron Jain template is selected by default." },
      { title: "Hindi support", body: "Switch to Hindi to get Hindi labels and type your information in Hindi for a complete Hindi biodata." },
    ],
    faqs: [
      { q: "Is the Jain biodata maker free?", a: "Yes. It is free, there is no signup and the PDF has no watermark." },
      { q: "Can I write sect and gotra?", a: "Yes. Use the community and gotra fields to add your sect, gotra and other family details." },
      { q: "Can I make a Jain biodata in Hindi?", a: "Yes. Switch the language to Hindi and enter your details in Hindi." },
      { q: "Can I use Jai Jinendra as a heading?", a: "Yes. Select Jain as the religion and the heading options include Jai Jinendra and Arihant." },
      { q: "Can I share it on WhatsApp?", a: "Yes. Save the biodata as an image and share it, or download the PDF." },
      { q: "Is my data stored on a server?", a: "No. Everything is created inside your browser." },
    ],
  },
  {
    slug: "marriage-biodata-format-in-hindi",
    lang: "hi",
    title: "Marriage Biodata Format in Hindi – शादी का बायोडाटा फ्री | CalcHub",
    description:
      "शादी का बायोडाटा हिन्दी में फ्री बनाएं। विवाह बायोडाटा फॉर्मेट, फोटो, 40+ टेम्पलेट, PDF डाउनलोड, बिना वॉटरमार्क। Marriage biodata format in Hindi.",
    h1: "Marriage Biodata Format in Hindi – शादी का बायोडाटा बनाएं (फ्री)",
    subtitle:
      "अपनी जानकारी भरें, फोटो लगाएं और हिन्दी में विवाह बायोडाटा तैयार करें। 40 से ज्यादा टेम्पलेट, PDF डाउनलोड, बिल्कुल फ्री और बिना वॉटरमार्क।",
    about: [
      { title: "बायोडाटा में क्या-क्या लिखें", body: "नाम, जन्म तिथि और समय, जन्म स्थान, ऊंचाई, रंग, शिक्षा, नौकरी या व्यवसाय, गोत्र, राशि, पिता और माता का नाम व पेशा, भाई-बहन, पता और संपर्क नंबर। अंत में अपने बारे में और जीवनसाथी से अपेक्षा की एक छोटी पंक्ति जोड़ सकते हैं।" },
      { title: "हिन्दी में कैसे बनाएं", body: "ऊपर भाषा में हिन्दी चुनें। सभी शीर्षक हिन्दी में बदल जाएंगे। अपनी जानकारी हिन्दी में टाइप करें, पसंदीदा टेम्पलेट चुनें और PDF डाउनलोड करें।" },
      { title: "फ्री और सुरक्षित", body: "आपकी फोटो और जानकारी आपके ब्राउज़र में ही रहती है, कहीं अपलोड नहीं होती। न कोई साइन-अप है, न वॉटरमार्क।" },
    ],
    faqs: [
      { q: "शादी का बायोडाटा हिन्दी में कैसे बनाएं?", a: "भाषा हिन्दी चुनें, अपनी जानकारी हिन्दी में भरें, टेम्पलेट चुनें और डाउनलोड PDF दबाएं। पूरा काम मोबाइल पर भी हो जाता है।" },
      { q: "क्या यह बायोडाटा मेकर फ्री है?", a: "हां, यह पूरी तरह फ्री है। साइन-अप की जरूरत नहीं है और PDF में कोई वॉटरमार्क नहीं आता।" },
      { q: "बायोडाटा में कौन सी जानकारी जरूरी है?", a: "नाम, जन्म तिथि, ऊंचाई, शिक्षा, नौकरी, परिवार की जानकारी और संपर्क नंबर। गोत्र, राशि और मांगलिक जैसी जानकारी परिवार की जरूरत के अनुसार जोड़ें।" },
      { q: "क्या फोटो लगा सकते हैं?", a: "हां, मुख्य फोटो के साथ नीचे एक या दो और फोटो भी जोड़ सकते हैं।" },
      { q: "बायोडाटा किस रूप में डाउनलोड होगा?", a: "A4 साइज का PDF या PNG इमेज, जिसे आप WhatsApp पर शेयर कर सकते हैं। सीधे प्रिंट भी कर सकते हैं।" },
      { q: "क्या मेरी जानकारी सुरक्षित है?", a: "हां। सब कुछ आपके ब्राउज़र में बनता है और केवल आपके डिवाइस पर सेव रहता है।" },
    ],
  },
  {
    slug: "marriage-biodata-maker-without-watermark",
    title: "Marriage Biodata Maker Without Watermark – Free PDF | CalcHub",
    description:
      "Make a marriage biodata without watermark, free and with no signup. 40+ templates, photo, Hindi & English, instant PDF and image download. No payment needed.",
    h1: "Marriage Biodata Maker Without Watermark – 100% Free",
    subtitle:
      "No watermark, no signup and no payment. Build your marriage biodata, preview it live and download a clean PDF or image.",
    about: [
      { title: "Why there is no watermark", body: "CalcHub is a free tool. The PDF and image you download are clean, without any logo, watermark or paid-plan banner on your biodata." },
      { title: "How it works", body: "Fill in your details, add a photo, choose a template and click Download PDF. Everything is created inside your browser, so it is fast and your data stays with you." },
      { title: "What you get", body: "More than 40 templates, English and Hindi, religion-wise headings, extra photos at the bottom, and PDF, PNG or print output." },
    ],
    faqs: [
      { q: "Does this biodata maker add a watermark?", a: "No. The PDF and image you download have no watermark." },
      { q: "Do I need to sign up or pay?", a: "No signup and no payment. You can create and download as many biodatas as you like." },
      { q: "Can I edit the biodata later?", a: "Yes. Your details are saved on your own device, so you can open the page again and continue editing." },
      { q: "Can I download it in Hindi?", a: "Yes. Switch the language to Hindi and enter your details in Hindi." },
      { q: "How many templates are there?", a: "More than 40 templates including Hindu, Muslim, Christian, Sikh, Buddhist, Jain and other designs." },
      { q: "Is it safe to upload my photo?", a: "The photo never leaves your device. It is used only in your browser to build the preview." },
    ],
  },
  {
    slug: "marriage-biodata-pdf-download",
    title: "Marriage Biodata PDF Download – Free A4 Format | CalcHub",
    description:
      "Create and download a marriage biodata PDF for free. Print-ready A4, photo, 40+ templates, English & Hindi, no watermark and no signup. Also save as image.",
    h1: "Marriage Biodata PDF Download (Free A4, Print Ready)",
    subtitle:
      "Fill in the form, check the live preview and download your marriage biodata as a print-ready A4 PDF or an image. Free, with no watermark.",
    about: [
      { title: "Print-ready A4 PDF", body: "The biodata is made on a single A4 page and the text size adjusts automatically so that everything fits. The PDF is ready to print at a shop or at home." },
      { title: "Save as image for WhatsApp", body: "Besides the PDF you can save the biodata as a high-quality PNG image and share it straight on WhatsApp." },
      { title: "Edit and download again", body: "Your details are saved in your browser, so you can come back, change anything and download a fresh PDF." },
    ],
    faqs: [
      { q: "How do I download my marriage biodata as PDF?", a: "Fill in your details, choose a template and press Download PDF next to the live preview." },
      { q: "What is the PDF size?", a: "A4, which is the standard size for printing biodata." },
      { q: "Is the PDF free and without watermark?", a: "Yes. It is free and has no watermark." },
      { q: "Can I get the biodata as an image?", a: "Yes. Use Save image to get a PNG that you can share on WhatsApp." },
      { q: "Can I print it directly?", a: "Yes. Use the Print button, or print the downloaded PDF." },
      { q: "Does it work on mobile?", a: "Yes. You can create and download the PDF on a phone as well." },
    ],
  },
  {
    slug: "marriage-biodata-kaise-banaye",
    lang: "hi",
    title: "Marriage Biodata Kaise Banaye – Free Online Biodata Maker | CalcHub",
    description:
      "Marriage biodata kaise banaye? Free online biodata maker me details bharo, photo lagao aur PDF download karo. Hindi aur English, 40+ templates, no watermark.",
    h1: "Marriage Biodata Kaise Banaye – Free Online (Hindi & English)",
    subtitle:
      "Sirf 5 minute me shaadi ka biodata banao. Details bharo, photo lagao, template chuno aur PDF download karo. Bilkul free aur bina watermark.",
    about: [
      { title: "Biodata banane ke steps", body: "1) Apni personal details bharo. 2) Education aur job likho. 3) Family details bharo. 4) Photo upload karo. 5) Template chuno aur Download PDF dabao. Preview saath-saath dikhta rehta hai." },
      { title: "Biodata me kya likhna chahiye", body: "Naam, janm tithi, height, education, job, family details, gotra ya community, contact number aur apne baare me 2-3 line. Jo detail nahi dena chahte use hide kar do." },
      { title: "Mobile par bhi chalta hai", body: "Ye tool phone par bhi achhe se chalta hai. Biodata ko PDF ya image me save karke WhatsApp par bhej sakte ho." },
    ],
    faqs: [
      { q: "Marriage biodata kaise banate hain?", a: "Is page par apni details bharo, photo lagao, template chuno aur Download PDF dabao. Poora process 5 minute me ho jata hai." },
      { q: "Kya ye free hai?", a: "Haan, bilkul free hai. Koi signup nahi aur PDF par watermark nahi aata." },
      { q: "Hindi me biodata ban sakta hai?", a: "Haan. Language Hindi chuno aur details Hindi me type karo." },
      { q: "Biodata me photo lagana zaruri hai?", a: "Zaruri nahi hai, lekin photo lagane se biodata better lagta hai. Chaho to photo hide kar sakte ho." },
      { q: "Biodata ka size kya hota hai?", a: "A4 size, jo printing ke liye standard hai." },
      { q: "Meri details safe hain?", a: "Haan. Sab kuch aapke browser me hi banta hai, kahin upload nahi hota." },
    ],
  },
  ...biodataLandingExtra,
].map((p) => ({ ...common, ...p }));
export const biodataLandingSlugs = biodataLanding.map((p) => p.slug);
