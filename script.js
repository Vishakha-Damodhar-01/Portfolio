
"use strict";

// ==================================================
// PORTFOLIO CONFIGURATION
// ==================================================

const YOUR_EMAIL = "vishakhadamodhar.gcp@gmail.com";

// Local development and deployed backend URLs.
// Replace the Render URL below with your actual URL
// after your backend is deployed.

const LOCAL_API_URL = "http://127.0.0.1:5000";


//here added the BAckend url

// const PRODUCTION_API_URL =
//     "https://YOUR-RENDER-SERVICE.onrender.com";

const PRODUCTION_API_URL =
    "https://vishakha-portfolio-g7g9.onrender.com/";   

    

// Automatically select the correct backend.
const API_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
        ? LOCAL_API_URL
        : PRODUCTION_API_URL;


// ==================================================
// INITIALIZE PORTFOLIO
// ==================================================

document.addEventListener("DOMContentLoaded", () => {

    // ------------------------------------------------
    // 1. MOBILE NAVIGATION
    // ------------------------------------------------

    const menuToggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    if (menuToggle && nav) {

        menuToggle.addEventListener("click", () => {
            nav.classList.toggle("open");
        });

        nav.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {
                nav.classList.remove("open");
            });

        });
    }


    // ------------------------------------------------
    // 2. AUTOMATIC COPYRIGHT YEAR
    // ------------------------------------------------

    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // ------------------------------------------------
    // 3. EMAIL LINK
    // ------------------------------------------------

    const emailLink = document.getElementById("emailLink");

    if (emailLink) {

        emailLink.href = `mailto:${YOUR_EMAIL}`;
        emailLink.textContent = YOUR_EMAIL;

    }


    // ------------------------------------------------
// 4. CONTACT FORM
// ------------------------------------------------

const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (form) {

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        if (!submitButton) {
            console.error("Submit button not found.");
            return;
        }

        const originalText = submitButton.innerHTML;

        // Clear previous status.
        if (formStatus) {
            formStatus.textContent = "";
            formStatus.className = "contact-form-status";
        }

        // Collect form values.
        const data = {
            name: form.elements["name"].value.trim(),
            email: form.elements["email"].value.trim(),
            topic: form.elements["topic"].value.trim(),
            message: form.elements["message"].value.trim()
        };

        // Validate fields.
        if (
            !data.name ||
            !data.email ||
            !data.topic ||
            !data.message
        ) {

            if (formStatus) {
                formStatus.textContent =
                    "Please complete all fields.";

                formStatus.classList.add("error");
            }

            return;
        }

        // Show sending state.
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        if (formStatus) {
            formStatus.textContent = "Sending your message...";
            formStatus.classList.add("sending");
        }

        try {

            console.log("Sending enquiry to:", API_URL);

            const response = await fetch(
                `${API_URL}/api/contact`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(data)
                }
            );

            const result = await response.json();

            console.log("Backend response:", result);

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    "Unable to send your message."
                );
            }

            // Successful submission.
            form.reset();

            if (formStatus) {
                formStatus.textContent =
                    "✓ Your message has been sent successfully! I'll get back to you soon.";

                formStatus.className =
                    "contact-form-status success";
            }

        } catch (error) {

            console.error("Contact form error:", error);

            if (formStatus) {
                formStatus.textContent =
                    error.message ||
                    "Unable to connect to the server. Please try again.";

                formStatus.className =
                    "contact-form-status error";
            }

        } finally {

            // Restore submit button.
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;

        }

    });

} else {

    console.error(
        "Contact form with id='contactForm' was not found."
    );

}


    // ------------------------------------------------
    // 5. IMAGE GALLERY LIGHTBOX
    // ------------------------------------------------

    const lightbox = document.getElementById("lightbox");

    const lightboxImage =
        document.getElementById("lightboxImage");

    const closeButton =
        document.getElementById("closeLightbox");


    if (lightbox && lightboxImage && closeButton) {

        document.querySelectorAll("[data-lightbox]").forEach(item => {

            item.addEventListener("click", () => {

                const img = item.querySelector("img");

                if (!img || img.style.display === "none") {
                    return;
                }

                lightboxImage.src = item.dataset.lightbox;

                lightbox.classList.add("open");

            });

        });


        function closeLightbox() {

            lightbox.classList.remove("open");

            lightboxImage.src = "";

        }


        closeButton.addEventListener("click", closeLightbox);


        lightbox.addEventListener("click", event => {

            if (event.target === lightbox) {
                closeLightbox();
            }

        });


        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeLightbox();
            }

        });

    }


    console.log("Portfolio JavaScript initialized successfully.");

});
