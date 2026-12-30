



// import React, {
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";

// import { Link, useSearchParams } from "react-router-dom";
// import * as Icons from "lucide-react";
// import { Search, Calculator } from "lucide-react";
// import { tools } from "../data/tools";
// import "../styles/ToolsPage.css";

// import Header from "../components/Header";
// import WhyChoose from "../components/WhyChoose";
// import HowItWorks from "../components/HowItWorks";
// import UniversalFAQ from "../components/UniversalFAQ";
// import Footer from "../components/Footer";

// const toolsFaqs = [
//   {
//     q: "How do I find the right calculator for my needs?",
//     a: "Browse the available categories and select a calculator based on the type of calculation you want to perform.",
//   },
//   {
//     q: "How do I use a calculator on CalcHub?",
//     a: "Open your preferred calculator, enter the required values in the input fields, and click the Calculate button to get your result.",
//   },
//   {
//     q: "Can I change the input values and calculate again?",
//     a: "Yes. You can update the input values anytime and calculate again to get updated results.",
//   },
//   {
//     q: "Why do I get different results when I change the input values?",
//     a: "Each calculator uses specific formulas. Even a small change in the input values can affect the final calculation result.",
//   },
//   {
//     q: "What should I do if I cannot find a specific tool?",
//     a: "You can suggest a new calculator or online tool through the Contact Us link in the footer. We welcome suggestions to improve CalcHub.",
//   },
//   {
//     q: "Are all the tools on this page free to use?",
//     a: "Yes. Every calculator and tool listed here is completely free, works without an account and has no usage limits.",
//   },
// ];

// export default function ToolsPage() {
//   const [params] = useSearchParams();

//   const initialCategory = params.get("category") || "All";

//   const [category, setCategory] = useState(initialCategory);
//   const [search, setSearch] = useState(params.get("search") || "");

//   // Category auto-scroll refs
//   const categoriesRef = useRef(null);
//   const pauseAutoScroll = useRef(false);
//   const resumeTimeout = useRef(null);

//   const categories = [
//     "All",
//     ...new Set(tools.map((tool) => tool.category)),
//   ];


//   // Automatically scroll category row on mobile

// useEffect(() => {
//   const container = categoriesRef.current;
//   if (!container) return;

//   let animationId;
//   let lastTime = 0;
//   let scrollPosition = container.scrollLeft;

//   const speed = 35; // pixels per second

//   const animate = (time) => {
//     if (!lastTime) lastTime = time;

//     const delta = Math.min((time - lastTime) / 1000, 0.05);
//     lastTime = time;

//     const isMobile = window.innerWidth <= 550;
//     const maxScroll =
//       container.scrollWidth - container.clientWidth;

//     if (isMobile && maxScroll > 2 && !pauseAutoScroll.current) {
//       scrollPosition += speed * delta;

//       if (scrollPosition >= maxScroll) {
//         scrollPosition = 0;
//       }

//       container.scrollLeft = scrollPosition;
//     } else {
//       scrollPosition = container.scrollLeft;
//     }

//     animationId = requestAnimationFrame(animate);
//   };

//   animationId = requestAnimationFrame(animate);

//   return () => {
//     cancelAnimationFrame(animationId);

//     if (resumeTimeout.current) {
//       clearTimeout(resumeTimeout.current);
//     }
//   };
// }, []);



//   // Pause scrolling while user interacts
//   const pauseCategoryScroll = () => {
//     pauseAutoScroll.current = true;

//     if (resumeTimeout.current) {
//       clearTimeout(resumeTimeout.current);
//     }
//   };

//   // Resume automatic scrolling after interaction
//   const resumeCategoryScroll = () => {
//     if (resumeTimeout.current) {
//       clearTimeout(resumeTimeout.current);
//     }

//     resumeTimeout.current = setTimeout(() => {
//       pauseAutoScroll.current = false;
//     }, 1800);
//   };

//   const handleCategoryClick = (item) => {
//     setCategory(item);
//     pauseCategoryScroll();
//     resumeCategoryScroll();
//   };

//   const filteredTools = useMemo(() => {
//     return tools.filter((tool) => {
//       const matchesCategory =
//         category === "All" || tool.category === category;

//       const matchesSearch =
//         `${tool.name} ${tool.description}`
//           .toLowerCase()
//           .includes(search.toLowerCase());

//       return matchesCategory && matchesSearch;
//     });
//   }, [category, search]);

//   return (
//     <div className="tools-page">
//       <Header />

//       <main className="tools-main">
//         <div className="tools-title">
//           <h1>Explore All Tools</h1>

//           <p>
//             Find the right tool for your everyday needs.
//           </p>
//         </div>

//         {/* Search Bar */}
//         <div className="tools-search">
//           <Search size={21} />

//           <input
//             type="search"
//             placeholder="Search calculators and tools..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//         </div>

//         {/* Category Filters */}
//         <div
//           className="tools-categories"
//           ref={categoriesRef}
//           onMouseEnter={pauseCategoryScroll}
//           onMouseLeave={resumeCategoryScroll}
//           onTouchStart={pauseCategoryScroll}
//           onTouchEnd={resumeCategoryScroll}
//           onWheel={pauseCategoryScroll}
//         >
//           {categories.map((item) => (
//             <button
//               key={item}
//               type="button"
//               onClick={() => handleCategoryClick(item)}
//               className={
//                 category === item ? "selected-category" : ""
//               }
//             >
//               {item}
//             </button>
//           ))}
//         </div>

//         {/* Tools Grid */}
//         <div className="tools-grid">
//           {filteredTools.map((tool) => {
//             const Icon = Icons[tool.icon] || Calculator;

//             return (
//               <Link
//                 key={tool.slug}
//                 to={`/${tool.slug}`}
//                 className="tool-card group"
//               >
//                 <div className="tool-card-top">
//                   <span className="tool-card-icon">
//                     <Icon size={23} />
//                   </span>
//                 </div>

//                 <span className="tool-category-label">
//                   {tool.category}
//                 </span>

//                 <h3>{tool.name}</h3>

//                 <p>{tool.description}</p>

//                 <span className="tool-open">
//                   Open Tool →
//                 </span>
//               </Link>
//             );
//           })}
//         </div>

//         {filteredTools.length === 0 && (
//           <div className="no-tools">
//             No tools found. Try another search.
//           </div>
//         )}
//       </main>

//       <WhyChoose />

//       <HowItWorks />

//       <UniversalFAQ
//         title="Frequently Asked Questions"
//         description="Quick answer to the things people ask most about CalcHub"
//         faqs={toolsFaqs}
//       />

//       <Footer />
//     </div>
//   );
// }





import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link, useSearchParams } from "react-router-dom";
import * as Icons from "lucide-react";
import { Search, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import "../styles/ToolsPage.css";

import Header from "../components/Header";
import WhyChoose from "../components/WhyChoose";
import HowItWorks from "../components/HowItWorks";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";

const toolsFaqs = [
  {
    q: "How do I find the right calculator for my needs?",
    a: "Browse the available categories and select a calculator based on the type of calculation you want to perform.",
  },
  {
    q: "How do I use a calculator on CalcHub?",
    a: "Open your preferred calculator, enter the required values in the input fields, and click the Calculate button to get your result.",
  },
  {
    q: "Can I change the input values and calculate again?",
    a: "Yes. You can update the input values anytime and calculate again to get updated results.",
  },
  {
    q: "Why do I get different results when I change the input values?",
    a: "Each calculator uses specific formulas. Even a small change in input values can affect the final calculation result.",
  },
  {
    q: "What should I do if I cannot find a specific tool?",
    a: "You can suggest a new calculator or online tool through the Contact Us link in the footer. We welcome suggestions to improve CalcHub.",
  },
  {
    q: "Are all the tools on this page free to use?",
    a: "Yes. Every calculator and tool listed here is completely free, works without an account and has no usage limits.",
  },
];

export default function ToolsPage() {
  const [params] = useSearchParams();

  const initialCategory = params.get("category") || "All";

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(params.get("search") || "");

  const categoriesRef = useRef(null);
  const pauseAutoScroll = useRef(false);
  const resumeTimeout = useRef(null);

  const categories = [
    "All",
    ...new Set(tools.map((tool) => tool.category)),
  ];

  // Mobile category auto-scroll
  useEffect(() => {
    const container = categoriesRef.current;
    if (!container) return;

    let animationId;
    let lastTime = 0;
    let scrollPosition = container.scrollLeft;

    const speed = 35;

    const animate = (time) => {
      if (!lastTime) lastTime = time;

      const delta = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      const isMobile = window.innerWidth <= 550;
      const maxScroll =
        container.scrollWidth - container.clientWidth;

      if (isMobile && maxScroll > 2 && !pauseAutoScroll.current) {
        scrollPosition += speed * delta;

        if (scrollPosition >= maxScroll) {
          scrollPosition = 0;
        }

        container.scrollLeft = scrollPosition;
      } else {
        scrollPosition = container.scrollLeft;
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);

      if (resumeTimeout.current) {
        clearTimeout(resumeTimeout.current);
      }
    };
  }, []);

  const pauseCategoryScroll = () => {
    pauseAutoScroll.current = true;

    if (resumeTimeout.current) {
      clearTimeout(resumeTimeout.current);
    }
  };

  const resumeCategoryScroll = () => {
    if (resumeTimeout.current) {
      clearTimeout(resumeTimeout.current);
    }

    resumeTimeout.current = setTimeout(() => {
      pauseAutoScroll.current = false;
    }, 1800);
  };

  const handleCategoryClick = (item) => {
    setCategory(item);
    pauseCategoryScroll();
    resumeCategoryScroll();
  };

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesCategory =
        category === "All" || tool.category === category;

      const matchesSearch =
        `${tool.name} ${tool.description}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  return (
    <div className="tools-page">
      <Header />

      <main className="tools-main">

        <div className="tools-title">
          <h1>Explore All Tools</h1>
          <p>
            Find the right tool for your everyday needs.
          </p>
        </div>

        {/* Sticky Search + Category Filters */}
        <div className="tools-sticky-filters">

          {/* Search Bar */}
          <div className="tools-search">
            <Search size={21} />

            <input
              type="search"
              placeholder="Search calculators and tools..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category Filters */}
          <div
            className="tools-categories"
            ref={categoriesRef}
            onMouseEnter={pauseCategoryScroll}
            onMouseLeave={resumeCategoryScroll}
            onTouchStart={pauseCategoryScroll}
            onTouchEnd={resumeCategoryScroll}
            onWheel={pauseCategoryScroll}
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleCategoryClick(item)}
                className={
                  category === item ? "selected-category" : ""
                }
              >
                {item}
              </button>
            ))}
          </div>

        </div>

        {/* Tools Grid */}
        <div className="tools-grid">
          {filteredTools.map((tool) => {
            const Icon = Icons[tool.icon] || Calculator;

            return (
              <Link
                key={tool.slug}
                to={`/${tool.slug}`}
                className="tool-card group"
              >
                <div className="tool-card-top">
                  <span className="tool-card-icon">
                    <Icon size={23} />
                  </span>
                </div>

                <span className="tool-category-label">
                  {tool.category}
                </span>

                <h3>{tool.name}</h3>

                <p>{tool.description}</p>

                <span className="tool-open">
                  Open Tool →
                </span>
              </Link>
            );
          })}
        </div>

        {filteredTools.length === 0 && (
          <div className="no-tools">
            No tools found. Try another search.
          </div>
        )}

      </main>

      <WhyChoose />

      <HowItWorks />

      <UniversalFAQ
        title="Frequently Asked Questions"
        description="Quick answer to the things people ask most about CalcHub"
        faqs={toolsFaqs}
      />

      <Footer />
    </div>
  );
}
