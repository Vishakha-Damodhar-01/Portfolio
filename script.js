const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));
document.getElementById("year").textContent = new Date().getFullYear();

// Replace this with your real email address before publishing.
const YOUR_EMAIL = "vishakhadamodhar18@gmail.com";
const emailLink = document.getElementById("emailLink");
emailLink.href = `mailto:${YOUR_EMAIL}`;
emailLink.textContent = YOUR_EMAIL;

// const form = document.getElementById("contactForm");
// form.addEventListener("submit", event => {
//   event.preventDefault();
//   const data = new FormData(form);
//   const subject = encodeURIComponent(`Portfolio enquiry: ${data.get("topic")}`);
//   const body = encodeURIComponent(
//     `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nTopic: ${data.get("topic")}\n\nMessage:\n${data.get("message")}`
//   );
//   window.location.href = `mailto:${YOUR_EMAIL}?subject=${subject}&body=${body}`;
// });



const API_URL = "http://127.0.0.1:5000";

const form = document.getElementById("contactForm");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    const originalText = submitButton.innerText;

    const data = {
        name: form.elements["name"].value.trim(),
        email: form.elements["email"].value.trim(),
        topic: form.elements["topic"].value,
        message: form.elements["message"].value.trim()
    };

    submitButton.disabled = true;
    submitButton.innerText = "Sending...";

    try {
        const response = await fetch(`${API_URL}/api/contact`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to send message.");
        }

        alert(result.message);
        form.reset();

    } catch (error) {
        alert(error.message || "Something went wrong. Please try again.");
    } finally {
        submitButton.disabled = false;
        submitButton.innerText = originalText;
    }
});

// Click gallery images to view a larger version.
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
document.querySelectorAll("[data-lightbox]").forEach(item => {
  item.addEventListener("click", () => {
    const img = item.querySelector("img");
    if (!img || img.style.display === "none") return;
    lightboxImage.src = item.dataset.lightbox;
    lightbox.classList.add("open");
  });
});
function closeLightbox() { lightbox.classList.remove("open"); lightboxImage.src = ""; }
document.getElementById("closeLightbox").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });
