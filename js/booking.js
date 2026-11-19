const form = document.querySelector('#booking-form');
const boatSelect = document.querySelector('#boat');
const baseSelect = document.querySelector('#base');
const dateInput = document.querySelector('#date');
const guestsInput = document.querySelector('#guests');
const fullNameInput = document.querySelector('#full-name');
const emailInput = document.querySelector('#booking-email');
const phoneInput = document.querySelector('#phone');
const notesInput = document.querySelector('#notes');
const feedback = document.querySelector('#booking-feedback');
const confirmation = document.querySelector('#booking-confirmation');

const params = new URLSearchParams(window.location.search); // Για να διαβάζει τις παραμέτρους στη URL
const boatFromUrl = params.get('boat');
const baseFromUrl = params.get('base');

if (boatFromUrl && boatSelect.querySelector(`option[value="${boatFromUrl}"]`)) {
    boatSelect.value = boatFromUrl;
}

if (baseFromUrl && baseSelect.querySelector(`option[value="${baseFromUrl}"]`)) {
    baseSelect.value = baseFromUrl;
}

if (dateInput) {
    const today = new Date().toLocaleDateString('en-CA');
    dateInput.min = today;
}

function showError(msg) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.hidden = false;
}

function hideError() {
    if (!feedback) return;
    feedback.textContent = '';
    feedback.hidden = true;
}

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const payload = {
            boat: boatSelect ? boatSelect.value.trim() : '',
            base: baseSelect ? baseSelect.value.trim() : '',
            date: dateInput ? dateInput.value.trim() : '',
            guests: guestsInput ? Number(guestsInput.value) : 1,
            full_name: fullNameInput ? fullNameInput.value.trim() : '',
            email: emailInput ? emailInput.value.trim() : '',
            phone: phoneInput ? phoneInput.value.trim() : '',
            notes: notesInput ? notesInput.value.trim() : ''
        };

        if (!payload.boat || !payload.base || !payload.date || !payload.full_name || !payload.email) {
            // Ελέγχει αν λείπει κάποιο από τα υποχρεωτικά πεδία.
            showError('Please fill in all required fields.');
            // Εμφανίζει μήνυμα σφάλματος στον χρήστη.
            return;
            // Σταματάει εδώ και δεν στέλνει αίτημα στον server.
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        // Βρίσκει το κουμπί υποβολής μέσα στη φόρμα.

        if (submitBtn) {
            // Αν υπάρχει το κουμπί:
            submitBtn.disabled = true;
            // Το απενεργοποιεί ώστε να μην πατηθεί διπλή φορά κατά την αποστολή.
            submitBtn.textContent = 'Sending request...';
            // Αλλάζει το κείμενο του κουμπιού για να δείχνει ότι γίνεται επεξεργασία.
        }

        try {
            // Ξεκινάει μπλοκ try/catch για να πιάσει τυχόν σφάλματα δικτύου ή JSON.

            const response = await fetch('api/bookings.php', {
                // Στέλνει ασύγχρονο HTTP αίτημα στο αρχείο api/bookings.php.
                method: 'POST',
                // Χρησιμοποιεί μέθοδο POST (κατάλληλη για αποστολή/δημιουργία δεδομένων).
                headers: { 'Content-Type': 'application/json' },
                // Ενημερώνει τον server ότι το σώμα του αιτήματος είναι σε μορφή JSON.
                body: JSON.stringify(payload)
                // Μετατρέπει το JS αντικείμενο "payload" σε JSON string.
            });

            const result = await response.json();
            // Διαβάζει και μετατρέπει την απάντηση του PHP script από JSON σε JS αντικείμενο.

            if (!response.ok || !result.success) {
                // Αν ο HTTP κώδικας δεν είναι επιτυχής (π.χ. 400/500) ή το PHP επέστρεψε success: false:
                showError(result.error || 'Could not save booking.');
                // Εμφανίζει το μήνυμα σφάλματος από το PHP (ή ένα γενικό μήνυμα).
                return;
                // Σταματάει την περαιτέρω εκτέλεση.
            }

            if (confirmation) {
                // Αν υπάρχει το κουτί επιβεβαίωσης #booking-confirmation:
                const b = result.booking || {};
                // Παίρνει τα στοιχεία της αποθηκευμένης κράτησης από την απάντηση του server.
                confirmation.textContent =
                    `Booking #${b.id} received for ${b.boat_name} (${b.base_name}) on ${b.cruise_date} for ${b.guests} guests.`;
                // Γράφει τη σύνοψη της κράτησης με τον κωδικό ID από τη MySQL.
                confirmation.hidden = false;
                // Εμφανίζει το κουτί επιβεβαίωσης.
            }

            form.reset();
            // Επαναφέρει όλα τα πεδία της φόρμας στην αρχική τους κατάσταση.

            if (dateInput) {
                // Επειδή το form.reset() καθαρίζει και το date input:
                dateInput.min = new Date().toLocaleDateString('en-CA');
                // Ξαναθέτει το ελάχιστο όριο ημερομηνίας στη σημερινή.
            }
        } catch (err) {
            // Αν προκύψει σφάλμα δικτύου (π.χ. ο Apache δεν τρέχει ή κόπηκε η σύνδεση):
            showError('Network error while connecting to server.');
            // Εμφανίζει φιλικό μήνυμα σφάλματος.
        } finally {
            // Εκτελείται ΠΑΝΤΑ στο τέλος (είτε πέτυχε είτε απέτυχε το fetch).
            if (submitBtn) {
                // Αν υπάρχει το κουμπί:
                submitBtn.disabled = false;
                // Το ενεργοποιεί ξανά.
                submitBtn.textContent = 'Request booking';
                // Επαναφέρει το αρχικό του κείμενο.
            }
        }
    });
}
