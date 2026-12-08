/* ==========================================================================
   CARGO VISION LIMITED — Interactive UI & Data Utilities
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Sticky header scroll shadow
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile menu toggle
  const toggleBtn = document.querySelector(".mobile-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 3. Highlight active nav link
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  // 4. Animated stat counters
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length > 0 && "IntersectionObserver" in window) {
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = (target * eased).toFixed(decimals);
        el.innerHTML = `${Number(val).toLocaleString()}${suffix ? `<span>${suffix}</span>` : ""}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((c) => obs.observe(c));
  }

  // 5. Client Directory Filtering (clients.html)
  const clientGrid = document.getElementById("clientGrid");
  const clientSearch = document.getElementById("clientSearch");
  const clientPills = document.querySelectorAll("[data-client-filter]");
  const clientEmpty = document.getElementById("clientEmpty");

  if (clientGrid) {
    let activeCategory = "all";

    const filterClients = () => {
      const query = (clientSearch ? clientSearch.value : "").trim().toLowerCase();
      const cards = clientGrid.querySelectorAll(".client-card");
      let visibleCount = 0;

      cards.forEach((card) => {
        const cat = card.dataset.category || "";
        const text = card.textContent.toLowerCase();
        const matchesCat = activeCategory === "all" || cat === activeCategory;
        const matchesSearch = !query || text.includes(query);
        const show = matchesCat && matchesSearch;
        card.style.display = show ? "" : "none";
        if (show) visibleCount += 1;
      });

      if (clientEmpty) {
        clientEmpty.style.display = visibleCount === 0 ? "block" : "none";
      }
    };

    clientPills.forEach((btn) => {
      btn.addEventListener("click", () => {
        clientPills.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.clientFilter;
        filterClients();
      });
    });

    if (clientSearch) {
      clientSearch.addEventListener("input", filterClients);
    }
  }

  // 6. Fleet Route & Vehicle Estimator (fleet.html)
  const estimatorForm = document.getElementById("fleetEstimator");
  if (estimatorForm) {
    const resultBox = document.getElementById("estimatorResult");
    const vehicleSpecs = {
      "covered-van": {
        name: "Covered Van (14ft – 23ft Weatherproof Box)",
        payload: "5 – 12 Metric Tons",
        bestFor: "Export Garments (RMG), Footwear, Electronics, FMCG & Factory-to-Warehouse transfers",
        units: "64 Units (42 Own + 22 Operated under CVL)",
      },
      "20ft-trailer": {
        name: "20ft Container Trailer",
        payload: "Up to 24 Metric Tons (1 × 20ft ISO Container)",
        bestFor: "Chattogram Port ↔ Factory heavy raw materials, chemicals, yarn & machinery",
        units: "Part of 54-Unit Trailer Fleet (36 Own + 18 Operated)",
      },
      "20ft-power-trailer": {
        name: "20ft Power Trailer (Heavy Prime Mover)",
        payload: "Up to 28 Metric Tons (High-Torque Port & Grade Haulage)",
        bestFor: "Dense industrial cargo, ISO tanks, compressors & time-critical port clearance",
        units: "Dedicated Heavy Prime-Mover Dispatch",
      },
      "40ft-trailer": {
        name: "40ft High-Bed / Flatbed Container Trailer",
        payload: "Up to 32 Metric Tons (1 × 40ft / High-Cube or 2 × 20ft Containers)",
        bestFor: "High-volume RMG export containers, home appliances, cotton & textile shipments",
        units: "Part of 54-Unit Trailer Fleet (36 Own + 18 Operated)",
      },
      "5-axle-trailer": {
        name: "5-Axle Heavy / Low-Bed Trailer",
        payload: "40 – 60+ Metric Tons (Oversized & Project Cargo)",
        bestFor: "Industrial boilers, factory machinery, transformers, Hyundai/Samsung project equipment",
        units: "Specialized Heavy-Haul & Low-Bed Division",
      },
    };

    const updateEstimate = () => {
      const type = document.getElementById("estVehicle").value;
      const corridor = document.getElementById("estCorridor").value;
      const spec = vehicleSpecs[type];
      if (!spec || !resultBox) return;

      resultBox.innerHTML = `
        <strong>Recommended Unit: ${spec.name}</strong><br>
        <span><strong>Selected Corridor:</strong> ${corridor}</span><br>
        <span><strong>Payload Capacity:</strong> ${spec.payload}</span><br>
        <span><strong>Fleet Availability:</strong> ${spec.units}</span><br>
        <span><strong>Optimal Use:</strong> ${spec.bestFor}</span><br>
        <div style="margin-top:10px;">
          <a href="contact.html?vehicle=${encodeURIComponent(spec.name)}&corridor=${encodeURIComponent(corridor)}" class="btn btn-primary btn-sm">Request Dispatch for This Route →</a>
        </div>
      `;
      resultBox.classList.add("visible");
    };

    estimatorForm.addEventListener("change", updateEstimate);
    estimatorForm.addEventListener("submit", (e) => {
      e.preventDefault();
      updateEstimate();
    });
    updateEstimate();
  }

  // 7. Quote & Dispatch Form (contact.html)
  const quoteForm = document.getElementById("quoteForm");
  if (quoteForm) {
    const params = new URLSearchParams(window.location.search);
    const vParam = params.get("vehicle");
    const cParam = params.get("corridor");
    const vehicleInput = document.getElementById("qVehicle");
    const routeInput = document.getElementById("qCorridor");

    if (vParam && vehicleInput) {
      Array.from(vehicleInput.options).forEach((opt) => {
        if (vParam.toLowerCase().includes(opt.value.toLowerCase()) || opt.text.toLowerCase().includes(vParam.split(" ")[0].toLowerCase())) {
          vehicleInput.value = opt.value;
        }
      });
    }
    if (cParam && routeInput) {
      Array.from(routeInput.options).forEach((opt) => {
        if (opt.text.toLowerCase().includes(cParam.split(" ")[0].toLowerCase())) {
          routeInput.value = opt.value;
        }
      });
    }

    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const company = document.getElementById("qCompany").value.trim();
      const contactName = document.getElementById("qName").value.trim();
      const phone = document.getElementById("qPhone").value.trim();
      const corridor = document.getElementById("qCorridor").value;
      const vehicle = document.getElementById("qVehicle").value;
      const industry = document.getElementById("qIndustry").value;
      const notes = document.getElementById("qNotes").value.trim();

      const refId = `CVL-${Math.floor(100000 + Math.random() * 900000)}`;
      const box = document.getElementById("quoteConfirmation");
      const subject = encodeURIComponent(`Freight Quote Request [${refId}] - ${company}`);
      const body = encodeURIComponent(
        `Reference: ${refId}\nCompany: ${company}\nContact Person: ${contactName}\nPhone: ${phone}\nCorridor: ${corridor}\nVehicle Type: ${vehicle}\nIndustry: ${industry}\nCargo Notes: ${notes || "N/A"}`
      );

      box.innerHTML = `
        <strong>Dispatch Inquiry Prepared — Reference #${refId}</strong>
        <p style="margin:8px 0 12px;">Thank you, <strong>${contactName}</strong> (${company}). Our 24/7 Operations Desk is ready to confirm rates and vehicle placement for <strong>${corridor}</strong> (${vehicle}).</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="btn btn-navy btn-sm" href="mailto:info@fusiongroupbd.com,cargovision@fusiongroupbd.com?subject=${subject}&body=${body}">Send via Email Client</a>
          <a class="btn btn-primary btn-sm" href="tel:+8801766900100">Call Hotline: 01766-900100</a>
        </div>
      `;
      box.classList.add("visible");
    });
  }
});
