import React, { useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, QrCode, RefreshCw, Check, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { tools } from "../data/tools";

const qrFaqs = [
  {
    q: "What types of QR codes can I create?",
    a: "You can create QR codes for weAbsite links, plain text, Wi-Fi networks, email, phone numbers, SMS, WhatsApp messages, UPI payments and contact cards."
  },
  {
    q: "Can I download my QR code?",
    a: "Yes. Download your QR code as a PNG image for sharing and printing, or as an SVG file for scalable, high-quality use."
  },
  {
    q: "Does this QR generator store my information?",
    a: "No. QR codes are generated directly in your browser. The information you enter is not uploaded to our server."
  },
  {
    q: "Will my QR code expire?",
    a: "The QR code itself does not expire. However, a website, payment address or other destination encoded in it may become unavailable or change."
  },
  {
    q: "Can I create a Wi-Fi QR code?",
    a: "Yes. Enter your network name, password and security type. Anyone scanning the QR code with a compatible device can connect to the network."
  },
  {
    q: "Can I use a QR code for UPI payments?",
    a: "Yes. Enter a valid UPI ID and optionally a payee name and amount. Always test the QR code with your payment app before sharing it."
  },
  {
    q: "Can I change the QR code colour?",
    a: "Yes. Choose foreground and background colours. For reliable scanning, keep strong contrast between the QR code and its background."
  },
  {
    q: "Why is my QR code not scanning?",
    a: "Use a dark foreground on a light background, avoid very small print sizes, keep the quiet zone clear and test the downloaded QR code before distributing it."
  }
];

const QR_TYPES = [
  { id: "url", label: "URL / Website", icon: Icons.Globe },
  { id: "text", label: "Plain Text", icon: Icons.FileText },
  { id: "wifi", label: "Wi-Fi", icon: Icons.Wifi },
  { id: "email", label: "Email", icon: Icons.Mail },
  { id: "phone", label: "Phone", icon: Icons.Phone },
  { id: "sms", label: "SMS", icon: Icons.MessageSquare },
  { id: "whatsapp", label: "WhatsApp", icon: Icons.MessageCircle },
  { id: "upi", label: "UPI Payment", icon: Icons.IndianRupee },
  { id: "vcard", label: "Contact Card", icon: Icons.Contact }
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const smallButton =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function buildQrValue(type, data) {
  const clean = (value) => String(value || "").trim();

  switch (type) {
    case "url": {
      const value = clean(data.url);
      if (!value) return "";
      return /^https?:\/\//i.test(value) ? value : `https://${value}`;
    }
    case "text":
      return clean(data.text);
    case "wifi": {
      const ssid = clean(data.ssid).replace(/([\\;,:"])/g, "\\$1");
      const password = clean(data.wifiPassword).replace(/([\\;,:"])/g, "\\$1");
      const security = data.security === "nopass" ? "nopass" : data.security;
      if (!ssid) return "";
      return `WIFI:T:${security};S:${ssid};P:${security === "nopass" ? "" : password};;`;
    }
    case "email": {
      const email = clean(data.email);
      if (!email) return "";
      const subject = encodeURIComponent(clean(data.subject));
      const body = encodeURIComponent(clean(data.emailBody));
      return `mailto:${email}${subject || body ? `?${subject ? `subject=${subject}` : ""}${subject && body ? "&" : ""}${body ? `body=${body}` : ""}` : ""}`;
    }
    case "phone": {
      const phone = clean(data.phone);
      return phone ? `tel:${phone}` : "";
    }
    case "sms": {
      const phone = clean(data.smsPhone);
      if (!phone) return "";
      return `SMSTO:${phone}:${clean(data.smsMessage)}`;
    }
    case "whatsapp": {
      const phone = clean(data.waPhone).replace(/[^\d]/g, "");
      if (!phone) return "";
      return `https://wa.me/${phone}${clean(data.waMessage) ? `?text=${encodeURIComponent(clean(data.waMessage))}` : ""}`;
    }
    case "upi": {
      const upi = clean(data.upiId);
      if (!upi) return "";
      const params = new URLSearchParams({ pa: upi, pn: clean(data.payeeName) });
      if (clean(data.amount)) params.set("am", clean(data.amount));
      params.set("cu", "INR");
      if (clean(data.transactionNote)) params.set("tn", clean(data.transactionNote));
      return `upi://pay?${params.toString()}`;
    }
    case "vcard": {
      const name = clean(data.contactName);
      if (!name) return "";
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${name}`,
        data.contactPhone ? `TEL:${clean(data.contactPhone)}` : "",
        data.contactEmail ? `EMAIL:${clean(data.contactEmail)}` : "",
        data.contactOrg ? `ORG:${clean(data.contactOrg)}` : "",
        data.contactWebsite ? `URL:${clean(data.contactWebsite)}` : "",
        "END:VCARD"
      ].filter(Boolean).join("\n");
    }
    default:
      return "";
  }
}

function Field({ label, value, onChange, placeholder, type = "text", required = false }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">
        {label}{required && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </label>
  );
}

export default function QrGenerator() {
  const [type, setType] = useState("url");
  const [data, setData] = useState({
    url: "https://example.com",
    text: "",
    ssid: "",
    wifiPassword: "",
    security: "WPA",
    email: "",
    subject: "",
    emailBody: "",
    phone: "",
    smsPhone: "",
    smsMessage: "",
    waPhone: "",
    waMessage: "",
    upiId: "",
    payeeName: "",
    amount: "",
    transactionNote: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    contactOrg: "",
    contactWebsite: ""
  });
  const [foreground, setForeground] = useState("#1e293b");
  const [background, setBackground] = useState("#ffffff");
  const [size, setSize] = useState(256);
  const [level, setLevel] = useState("M");
  const [includeMargin, setIncludeMargin] = useState(true);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const qrRef = useRef(null);

  const qrValue = useMemo(() => buildQrValue(type, data), [type, data]);
  const canGenerate = Boolean(qrValue.trim());

  const update = (key, value) => {
    setData((current) => ({ ...current, [key]: value }));
    setNotice("");
  };

  const generate = () => {
    if (!canGenerate) {
      setNotice("Please enter the required information to create your QR code.");
      return;
    }
    setHistory((items) => [
      { id: `${Date.now()}-${items.length}`, type, label: QR_TYPES.find((item) => item.id === type)?.label, value: qrValue },
      ...items
    ].slice(0, 8));
    setNotice("Your QR code is ready. Scan it to test before sharing.");
  };

  const copyValue = async () => {
    if (!qrValue) return;
    try {
      await navigator.clipboard.writeText(qrValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Select and copy the content manually.");
    }
  };

  const downloadSvg = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;
    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const source = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    downloadBlob(blob, "calchub-qr-code.svg");
  };

  const downloadPng = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(size * 2));
    clone.setAttribute("height", String(size * 2));
    const source = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size * 2;
      canvas.height = size * 2;
      const context = canvas.getContext("2d");
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, "calchub-qr-code.png");
      }, "image/png");
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      setNotice("Could not export PNG. Please try downloading the SVG instead.");
    };
    image.src = url;
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const clearForm = () => {
    setData({
      url: "", text: "", ssid: "", wifiPassword: "", security: "WPA",
      email: "", subject: "", emailBody: "", phone: "", smsPhone: "",
      smsMessage: "", waPhone: "", waMessage: "", upiId: "", payeeName: "",
      amount: "", transactionNote: "", contactName: "", contactPhone: "",
      contactEmail: "", contactOrg: "", contactWebsite: ""
    });
    setNotice("");
  };

  const renderFields = () => {
    switch (type) {
      case "url":
        return <Field label="Website URL" value={data.url} onChange={(v) => update("url", v)} placeholder="https://example.com" required />;
      case "text":
        return (
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">Your Text <span className="text-red-500">*</span></span>
            <textarea rows={6} value={data.text} onChange={(e) => update("text", e.target.value)} placeholder="Type your message here..." className={`${inputClass} resize-y`} />
          </label>
        );
      case "wifi":
        return (
          <div className="space-y-4">
            <Field label="Network Name (SSID)" value={data.ssid} onChange={(v) => update("ssid", v)} placeholder="Your Wi-Fi name" required />
            <Field label="Wi-Fi Password" value={data.wifiPassword} onChange={(v) => update("wifiPassword", v)} placeholder="Enter Wi-Fi password" />
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-800">Security Type</span>
              <select value={data.security} onChange={(e) => update("security", e.target.value)} className={inputClass}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No password</option>
              </select>
            </label>
          </div>
        );
      case "email":
        return (
          <div className="space-y-4">
            <Field label="Email Address" value={data.email} onChange={(v) => update("email", v)} placeholder="name@example.com" required />
            <Field label="Subject" value={data.subject} onChange={(v) => update("subject", v)} placeholder="Email subject" />
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-800">Message</span>
              <textarea rows={3} value={data.emailBody} onChange={(e) => update("emailBody", e.target.value)} placeholder="Write an optional message..." className={`${inputClass} resize-y`} />
            </label>
          </div>
        );
      case "phone":
        return <Field label="Phone Number" value={data.phone} onChange={(v) => update("phone", v)} placeholder="+91 98765 43210" required />;
      case "sms":
        return (
          <div className="space-y-4">
            <Field label="Phone Number" value={data.smsPhone} onChange={(v) => update("smsPhone", v)} placeholder="+91 98765 43210" required />
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-800">SMS Message</span>
              <textarea rows={3} value={data.smsMessage} onChange={(e) => update("smsMessage", e.target.value)} placeholder="Your SMS message..." className={`${inputClass} resize-y`} />
            </label>
          </div>
        );
      case "whatsapp":
        return (
          <div className="space-y-4">
            <Field label="WhatsApp Number (with country code)" value={data.waPhone} onChange={(v) => update("waPhone", v)} placeholder="919876543210" required />
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-800">Pre-filled Message</span>
              <textarea rows={3} value={data.waMessage} onChange={(e) => update("waMessage", e.target.value)} placeholder="Hello! I would like to know more..." className={`${inputClass} resize-y`} />
            </label>
          </div>
        );
      case "upi":
        return (
          <div className="space-y-4">
            <Field label="UPI ID" value={data.upiId} onChange={(v) => update("upiId", v)} placeholder="yourname@bank" required />
            <Field label="Payee Name" value={data.payeeName} onChange={(v) => update("payeeName", v)} placeholder="Your name or business name" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Amount (INR)" value={data.amount} onChange={(v) => update("amount", v)} placeholder="Optional" type="number" />
              <Field label="Payment Note" value={data.transactionNote} onChange={(v) => update("transactionNote", v)} placeholder="Optional note" />
            </div>
            <p className="text-xs leading-5 text-amber-700">Always verify the UPI ID and test the payment QR with your UPI app before displaying it.</p>
          </div>
        );
      case "vcard":
        return (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name" value={data.contactName} onChange={(v) => update("contactName", v)} placeholder="Your name" required />
            <Field label="Phone Number" value={data.contactPhone} onChange={(v) => update("contactPhone", v)} placeholder="+91 98765 43210" />
            <Field label="Email" value={data.contactEmail} onChange={(v) => update("contactEmail", v)} placeholder="name@example.com" />
            <Field label="Organization" value={data.contactOrg} onChange={(v) => update("contactOrg", v)} placeholder="Company name" />
            <div className="sm:col-span-2">
              <Field label="Website" value={data.contactWebsite} onChange={(v) => update("contactWebsite", v)} placeholder="https://example.com" />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                {/* <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">QR CODE TOOL</span> */}
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">All-in-One QR Generator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Create custom QR codes for websites, Wi-Fi, contact details, WhatsApp, UPI payments and more — instantly and for free.</p>
              </div>

              <div className="mb-6">
                <span className="mb-3 block text-sm font-bold text-slate-800">Choose QR Code Type</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {QR_TYPES.map((item) => {
                    const Icon = item.icon;
                    const active = type === item.id;
                    return (
                      <button key={item.id} type="button" onClick={() => { setType(item.id); setNotice(""); }} className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-bold transition ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>
                        <Icon size={16} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-7 space-y-4">
                <p className="text-sm font-bold text-slate-800">Enter Your Information</p>
                {renderFields()}
              </div>

              <div className="mb-7 border-t border-slate-100 pt-6">
                <p className="mb-4 text-sm font-bold text-slate-800">Customize QR Code</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-800">QR Colour</span>
                    <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-3">
                      <input type="color" value={foreground} onChange={(e) => setForeground(e.target.value)} className="h-8 w-10 cursor-pointer border-0 bg-transparent" />
                      <span className="text-sm font-semibold text-slate-600">{foreground.toUpperCase()}</span>
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-800">Background Colour</span>
                    <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 px-3">
                      <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-8 w-10 cursor-pointer border-0 bg-transparent" />
                      <span className="text-sm font-semibold text-slate-600">{background.toUpperCase()}</span>
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-800">QR Size</span>
                    <select value={size} onChange={(e) => setSize(Number(e.target.value))} className={inputClass}>
                      <option value={160}>Small (160 px)</option>
                      <option value={256}>Medium (256 px)</option>
                      <option value={384}>Large (384 px)</option>
                      <option value={512}>Extra Large (512 px)</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-800">Error Correction</span>
                    <select value={level} onChange={(e) => setLevel(e.target.value)} className={inputClass}>
                      <option value="L">Low (7%)</option>
                      <option value="M">Medium (15%)</option>
                      <option value="Q">Quartile (25%)</option>
                      <option value="H">High (30%)</option>
                    </select>
                  </label>
                </div>
                <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={includeMargin} onChange={(e) => setIncludeMargin(e.target.checked)} className="h-4 w-4 accent-blue-600" />
                  Include quiet-zone margin for easier scanning
                </label>
              </div>

              {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
                  <QrCode size={19} /> Generate QR Code
                </button>
                <button type="button" onClick={copyValue} disabled={!canGenerate} className={smallButton}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy Content"}
                </button>
                <button type="button" onClick={clearForm} className={smallButton}>
                  <Icons.Trash2 size={15} /> Clear Form
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">QR Code Preview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{canGenerate ? "● Live Preview" : "● Ready to Create"}</span>
                </div>
                <div className="mt-7 flex min-h-[300px] items-center justify-center rounded-xl border border-white/20 bg-white p-5">
                  {canGenerate ? (
                    <div ref={qrRef} className="max-w-full overflow-hidden rounded-lg p-2" style={{ backgroundColor: background }}>
                      <QRCodeSVG value={qrValue} size={size} bgColor={background} fgColor={foreground} level={level} includeMargin={includeMargin} />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center text-slate-400">
                      <QrCode size={54} strokeWidth={1.5} />
                      <p className="mt-4 text-sm font-bold text-slate-600">Your QR code will appear here</p>
                      <p className="mt-2 max-w-xs text-xs leading-5">Choose a QR type and enter your information to see the preview.</p>
                    </div>
                  )}
                </div>
                <p className="mt-4 text-center text-xs leading-5 text-blue-100">Scan with your phone camera to test your QR code before sharing.</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="QR Type" value={QR_TYPES.find((item) => item.id === type)?.label || "—"} />
                <Stat label="Image Size" value={`${size} × ${size} px`} />
                <Stat label="Error Correction" value={level} />
                <Stat label="Content Length" value={qrValue.length.toLocaleString("en-IN")} />
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button type="button" onClick={downloadPng} disabled={!canGenerate} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={17} /> Download PNG
                </button>
                <button type="button" onClick={downloadSvg} disabled={!canGenerate} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={17} /> Download SVG
                </button>
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Privacy tip:</strong> QR codes are created locally in your browser. Avoid putting passwords or sensitive personal information into QR codes that will be publicly displayed.</p>
                </div>
              </div>

              <div className="mt-7">
                <p className="mb-3 text-sm font-bold text-slate-800">Encoded Content</p>
                <div className="max-h-32 overflow-auto break-all rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-600">
                  {qrValue || "Your QR code content will appear here."}
                </div>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Recent QR Codes</h2>
                <p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently generated QR code content." : "Your generated QR codes will appear here."}</p>
              </div>
              {history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}
            </div>
            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.label}</span>
                      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(item.value); setNotice("Previous QR content copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous QR content"><Copy size={15} /></button>
                    </div>
                    <p className="mt-3 break-all text-xs leading-5 text-slate-600">{item.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <QrCode size={30} className="text-blue-500" />
                <h3 className="mt-3 font-bold text-slate-800">No QR codes yet</h3>
                <p className="mt-1 text-sm text-slate-500">Create a QR code and it will appear here during this session.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About QR Codes</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">QR codes make it easy to share information with a quick scan. Create codes for websites, payments, Wi-Fi access, contact details and everyday sharing.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is a QR Code?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">A QR code is a two-dimensional barcode that stores information such as a web address, text, contact details or payment information. A phone camera or QR scanner can read it quickly.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Where Can You Use QR Codes?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">QR codes are useful on business cards, restaurant menus, product packaging, posters, shop counters, event tickets, Wi-Fi signs and payment displays.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Tips for Better QR Code Scanning</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Use High Contrast</h4><p className="mt-2 text-sm leading-6 text-slate-600">Choose a dark QR colour with a light background for reliable scanning.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Print at a Good Size</h4><p className="mt-2 text-sm leading-6 text-slate-600">Avoid printing QR codes too small or stretching them out of proportion.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Test Before Sharing</h4><p className="mt-2 text-sm leading-6 text-slate-600">Scan the downloaded image with more than one device before publishing it.</p></div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about QR code types, customization, downloading and privacy." faqs={qrFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}
