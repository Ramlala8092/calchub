
import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, ShieldCheck, Lock, Copy, Download, RefreshCw, Check } from "lucide-react";
import { tools } from "../data/tools";

// FAQ CONTENT
const passwordFaqs = [
    {
        q: "What is a strong password?",
        a: "A strong password is a combination of uppercase letters, lowercase letters, numbers and special symbols. A password of at least 16 characters is recommended for better security."
    },
    {
        q: "How long should my password be?",
        a: "For most accounts, use at least 12 to 16 characters. Longer passwords are generally harder to guess, especially when they use a variety of characters."
    },
    {
        q: "Are the generated passwords secure?",
        a: "This tool uses your browser's cryptographically secure random number generator to generate passwords. However, always protect your passwords and avoid sharing them."
    },
    {
        q: "Can I generate passwords with special characters?",
        a: "Yes. Enable the Symbols option to include special characters such as !, @, #, $, %, &, and * in your generated password."
    },
    {
        q: "Can I copy my generated password?",
        a: "Yes. Click the Copy button next to your generated password to copy it to your clipboard."
    },
    {
        q: "Are my generated passwords stored?",
        a: "No. This tool generates passwords directly in your browser. It does not send generated passwords to a server or store them in an online database."
    },
    {
        q: "Can I download generated passwords?",
        a: "Yes. Click the Download TXT button to download your generated passwords as a text file."
    },
    {
        q: "What makes a password weak?",
        a: "Short passwords, common words, predictable sequences, personal information and repeated characters can make passwords easier to guess."
    }
];

// RELATED TOOLS
// SECURE RANDOM NUMBER
function secureRandomInt(max) {
    if (!Number.isInteger(max) || max < 1 || max > 65536) {
        throw new Error("Invalid random range.");
    }

    const limit = Math.floor(65536 / max) * max;
    const values = new Uint16Array(1);

    do {
        window.crypto.getRandomValues(values);
    } while (values[0] >= limit);

    return values[0] % max;
}

// PASSWORD GENERATOR
function generateSecurePassword(length, options) {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    const enabledSets = [];

    if (options.uppercase) enabledSets.push(uppercase);
    if (options.lowercase) enabledSets.push(lowercase);
    if (options.numbers) enabledSets.push(numbers);
    if (options.symbols) enabledSets.push(symbols);

    if (!enabledSets.length) {
        throw new Error("Select at least one character type.");
    }

    if (length < enabledSets.length) {
        throw new Error("Password length is too short for selected options.");
    }

    const allCharacters = enabledSets.join("");
    const password = [];

    // Ensure every selected character type is included
    enabledSets.forEach((set) => {
        password.push(set[secureRandomInt(set.length)]);
    });

    // Fill remaining positions
    while (password.length < length) {
        password.push(allCharacters[secureRandomInt(allCharacters.length)]);
    }

    // Secure Fisher-Yates shuffle
    for (let i = password.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [password[i], password[j]] = [password[j], password[i]];
    }

    return password.join("");
}

// PASSWORD STRENGTH
function getPasswordStrength(password, options) {
    if (!password) return null;

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (password.length >= 24) score++;

    if (options.uppercase && options.lowercase) score++;
    if (options.numbers) score++;
    if (options.symbols) score++;

    if (score <= 2) {
        return {
            label: "Weak",
            color: "bg-red-500",
            text: "text-red-600",
            width: "25%"
        };
    }

    if (score <= 4) {
        return {
            label: "Fair",
            color: "bg-orange-500",
            text: "text-orange-600",
            width: "50%"
        };
    }

    if (score <= 5) {
        return {
            label: "Good",
            color: "bg-yellow-500",
            text: "text-yellow-600",
            width: "75%"
        };
    }

    return {
        label: "Strong",
        color: "bg-green-500",
        text: "text-green-600",
        width: "100%"
    };
}

export default function StrongPasswordGenerator() {
    const [length, setLength] = useState(16);

    const [options, setOptions] = useState({
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true
    });

    const [passwords, setPasswords] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [copied, setCopied] = useState(null);
    const [error, setError] = useState("");

    const generatePasswords = () => {
        try {
            if (!window.crypto?.getRandomValues) {
                throw new Error("Secure password generation is not supported by this browser.");
            }

            const generated = Array.from({ length: quantity }, () =>
                generateSecurePassword(length, options)
            );

            setPasswords(generated);
            setCopied(null);
            setError("");
        } catch (err) {
            setError(err.message);
        }
    };

    const toggleOption = (key) => {
        setOptions((prev) => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const copyPassword = async (password, index) => {
        try {
            await navigator.clipboard.writeText(password);
            setCopied(index);
            setTimeout(() => setCopied(null), 1800);
        } catch {
            setError("Unable to copy. Please copy the password manually.");
        }
    };

    const downloadPasswords = () => {
        if (!passwords.length) return;

        const content = passwords
            .map((password, index) => `Password ${index + 1}: ${password}`)
            .join("\n");

        const blob = new Blob([content], {
            type: "text/plain;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "strong-passwords.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    const strength = passwords.length
        ? getPasswordStrength(passwords[0], options)
        : null;

    const optionItems = [
        {
            key: "uppercase",
            title: "Uppercase Letters",
            description: "A to Z",
            example: "ABC",
            icon: Icons.CaseUpper
        },
        {
            key: "lowercase",
            title: "Lowercase Letters",
            description: "a to z",
            example: "abc",
            icon: Icons.CaseLower
        },
        {
            key: "numbers",
            title: "Numbers",
            description: "0 to 9",
            example: "123",
            icon: Icons.Hash
        },
        {
            key: "symbols",
            title: "Special Symbols",
            description: "! @ # $ % &",
            example: "!@#",
            icon: Icons.Asterisk
        }
    ];

    return (
        <>
            <Header />

            <main className="min-h-screen bg-slate-50">
                <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">

                    {/* MAIN GENERATOR */}
                    <div className="grid items-start gap-6 lg:grid-cols-2">

                        {/* LEFT PANEL */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

                            <div className="mb-8">
                                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                                    SECURITY TOOL
                                </span>

                                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                                    Strong Password Generator
                                </h1>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    Create strong, random and secure passwords instantly.
                                    Customize password length and character types to protect
                                    your online accounts.
                                </p>
                            </div>

                            {/* PASSWORD LENGTH */}
                            <div className="mb-8">
                                <div className="mb-4 flex items-center justify-between">
                                    <label className="text-sm font-bold text-slate-800">
                                        Password Length
                                    </label>

                                    <span className="rounded-lg bg-blue-50 px-4 py-2 text-lg font-extrabold text-blue-700">
                                        {length}
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min="8"
                                    max="64"
                                    value={length}
                                    onChange={(e) => setLength(Number(e.target.value))}
                                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-blue-100 accent-blue-600"
                                    aria-label="Password length"
                                />

                                <div className="mt-3 flex justify-between text-xs font-medium text-slate-400">
                                    <span>8 Characters</span>
                                    <span>64 Characters</span>
                                </div>

                                <div className="mt-4 grid grid-cols-4 gap-2">
                                    {[12, 16, 24, 32].map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setLength(value)}
                                            className={`rounded-lg border px-2 py-2.5 text-xs font-bold transition ${length === value
                                                    ? "border-blue-600 bg-blue-600 text-white"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                                                }`}
                                        >
                                            {value}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* CHARACTER OPTIONS */}
                            <div className="mb-7">
                                <div className="mb-4">
                                    <p className="text-sm font-bold text-slate-800">
                                        Character Types
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Select the characters to include in your password.
                                    </p>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {optionItems.map((item) => {
                                        const Icon = item.icon;
                                        const active = options[item.key];

                                        return (
                                            <button
                                                key={item.key}
                                                type="button"
                                                onClick={() => toggleOption(item.key)}
                                                aria-pressed={active}
                                                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${active
                                                        ? "border-blue-300 bg-blue-50/70"
                                                        : "border-slate-200 bg-white hover:border-blue-200"
                                                    }`}
                                            >
                                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active
                                                        ? "bg-blue-100 text-blue-600"
                                                        : "bg-slate-100 text-slate-500"
                                                    }`}>
                                                    <Icon size={19} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-bold text-slate-800">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {item.description}
                                                    </p>
                                                </div>

                                                <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${active
                                                        ? "border-blue-600 bg-blue-600 text-white"
                                                        : "border-slate-300 bg-white"
                                                    }`}>
                                                    {active && <Check size={13} />}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* QUANTITY */}
                            <div className="mb-7">
                                <label className="mb-3 block text-sm font-bold text-slate-800">
                                    Number of Passwords
                                </label>

                                <div className="grid grid-cols-4 gap-2">
                                    {[1, 3, 5, 10].map((num) => (
                                        <button
                                            key={num}
                                            type="button"
                                            onClick={() => setQuantity(num)}
                                            className={`rounded-lg border py-3 text-sm font-bold transition ${quantity === num
                                                    ? "border-blue-600 bg-blue-600 text-white"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                                                }`}
                                        >
                                            {num}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
                                >
                                    {error}
                                </div>
                            )}

                            {/* GENERATE BUTTON */}
                            <button
                                type="button"
                                onClick={generatePasswords}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                            >
                                <RefreshCw size={19} />
                                Generate Strong Password
                            </button>

                            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                                <Lock size={14} className="text-green-600" />
                                Generated locally in your browser
                            </div>
                        </section>

                        {/* RIGHT PANEL */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

                            {/* RESULT CARD */}
                            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-xl font-bold">
                                        Generated Password
                                    </h2>

                                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                                        {passwords.length ? "● Generated" : "● Ready"}
                                    </span>
                                </div>

                                <div className="mt-8 min-h-24 rounded-xl border border-white/20 bg-white/10 p-4">
                                    {passwords.length ? (
                                        <div className="space-y-3">
                                            {passwords.map((password, index) => (
                                                <div
                                                    key={`${index}-${password}`}
                                                    className="flex items-center gap-2 rounded-lg bg-white/10 p-3"
                                                >
                                                    <p className="min-w-0 flex-1 break-all font-mono text-sm font-bold leading-7">
                                                        {password}
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={() => copyPassword(password, index)}
                                                        aria-label={`Copy password ${index + 1}`}
                                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20 transition hover:bg-white/30"
                                                    >
                                                        {copied === index
                                                            ? <Check size={17} />
                                                            : <Copy size={17} />
                                                        }
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex min-h-24 flex-col items-center justify-center text-center">
                                            <Icons.KeyRound size={30} className="text-blue-100" />
                                            <p className="mt-3 text-sm font-semibold text-white">
                                                Your password will appear here
                                            </p>
                                            <p className="mt-1 text-xs text-blue-100">
                                                Customize options and click Generate
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-xs text-blue-100">
                                        {passwords.length} password(s) generated
                                    </span>

                                    <button
                                        type="button"
                                        disabled={!passwords.length}
                                        onClick={downloadPasswords}
                                        className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Download size={15} />
                                        Download TXT
                                    </button>
                                </div>
                            </div>

                            {/* STRENGTH */}
                            <div className="mt-6 rounded-xl border border-slate-200 p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-sm font-bold text-slate-800">
                                        Password Strength
                                    </p>

                                    <span className={`text-sm font-extrabold ${strength ? strength.text : "text-slate-400"
                                        }`}>
                                        {strength?.label || "Not Generated"}
                                    </span>
                                </div>

                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${strength?.color || "bg-slate-300"
                                            }`}
                                        style={{ width: strength?.width || "0%" }}
                                    />
                                </div>

                                <p className="mt-3 text-xs leading-5 text-slate-500">
                                    {strength
                                        ? `Your password has ${length} characters and uses your selected character types.`
                                        : "Generate a password to see its strength indicator."
                                    }
                                </p>
                            </div>

                            {/* STATS */}
                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <Stat
                                    label="Password Length"
                                    value={`${length} Characters`}
                                />
                                <Stat
                                    label="Password Count"
                                    value={passwords.length}
                                />
                                <Stat
                                    label="Character Types"
                                    value={Object.values(options).filter(Boolean).length}
                                />
                                <Stat
                                    label="Symbols Enabled"
                                    value={options.symbols ? "Yes" : "No"}
                                />
                            </div>

                            {/* SECURITY TIP */}
                            <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                                <div className="flex items-start gap-3">
                                    <ShieldCheck
                                        className="mt-0.5 shrink-0 text-blue-600"
                                        size={21}
                                    />

                                    <div>
                                        <p className="text-sm font-bold text-blue-900">
                                            Security Tip
                                        </p>
                                        <p className="mt-1 text-sm leading-6 text-blue-800">
                                            Use a unique password for every account. Consider
                                            storing your passwords in a trusted password manager
                                            and enable two-factor authentication.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* COPY ALL */}
                            <button
                                type="button"
                                disabled={!passwords.length}
                                onClick={() => copyPassword(passwords.join("\n"), "all")}
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {copied === "all"
                                    ? <Check size={18} />
                                    : <Copy size={18} />
                                }
                                {copied === "all" ? "Copied All Passwords" : "Copy All Passwords"}
                            </button>
                        </section>
                    </div>

                    {/* INFORMATION SECTION */}
                    <section className="mt-12">

                        <div className="mb-8">
                            <h2 className="text-3xl font-extrabold text-slate-900">
                                Everything You Need to Know{" "}
                                <span className="text-blue-600">
                                    About Strong Passwords
                                </span>
                            </h2>

                            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                                Protecting your online accounts starts with strong and
                                unique passwords. Our free password generator helps you
                                create random passwords using different character types
                                and customizable lengths.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">

                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Lock size={24} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-slate-900">
                                    Why Strong Passwords Matter
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    Weak passwords can make online accounts vulnerable
                                    to guessing and automated attacks. Longer, unique
                                    passwords help protect your personal information,
                                    emails, financial accounts and other online services.
                                </p>
                            </article>

                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Icons.ShieldCheck size={24} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-slate-900">
                                    What Makes a Password Secure?
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    A secure password should be long, unique and
                                    unpredictable. Combining uppercase letters,
                                    lowercase letters, numbers and special symbols
                                    provides more possible character combinations.
                                </p>
                            </article>

                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                                <h3 className="text-xl font-bold text-slate-900">
                                    Best Practices for Password Security
                                </h3>

                                <div className="mt-5 grid gap-4 sm:grid-cols-2">

                                    {[
                                        {
                                            title: "Use Long Passwords",
                                            description: "Choose at least 16 characters for important accounts."
                                        },
                                        {
                                            title: "Avoid Reusing Passwords",
                                            description: "Create a different password for each online account."
                                        },
                                        {
                                            title: "Use a Password Manager",
                                            description: "Store and manage your passwords securely."
                                        },
                                        {
                                            title: "Enable Two-Factor Authentication",
                                            description: "Add another layer of protection to your accounts."
                                        }
                                    ].map((item) => (
                                        <div key={item.title} className="rounded-xl bg-slate-50 p-5">
                                            <h4 className="font-bold text-slate-900">
                                                {item.title}
                                            </h4>
                                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                                {item.description}
                                            </p>
                                        </div>
                                    ))}

                                </div>
                            </article>

                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                                <h3 className="text-xl font-bold text-slate-900">
                                    How to Use This Password Generator
                                </h3>

                                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                                    {[
                                        ["01", "Choose Length", "Select how many characters you want in your password."],
                                        ["02", "Select Options", "Choose uppercase, lowercase, numbers and symbols."],
                                        ["03", "Generate & Copy", "Generate your password and copy or download it."]
                                    ].map(([number, title, description]) => (
                                        <div key={number} className="rounded-xl bg-slate-50 p-5">
                                            <span className="text-2xl font-extrabold text-blue-600">
                                                {number}
                                            </span>
                                            <h4 className="mt-3 font-bold text-slate-900">
                                                {title}
                                            </h4>
                                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                                {description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </article>

                        </div>
                    </section>

                    {/* RELATED TOOLS */}
                    <RelatedTools />

                    {/* FAQ */}
                    <UniversalFAQ
                        title="Frequently Asked Questions"
                        description="Find answers to common questions about password generation, security and protecting your online accounts."
                        faqs={passwordFaqs}
                    />

                </div>
            </main>

            <Footer />
        </>
    );
}

// STAT COMPONENT
function Stat({ label, value }) {
    return (
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
            <p className="text-xs font-medium text-slate-500">
                {label}
            </p>

            <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">
                {value}
            </p>
        </div>
    );
}
