const API_BASE_URL = 'http://localhost:5000';

const studentData = JSON.parse(localStorage.getItem('sl_student'));

if (!studentData) {
  window.location.href = 'index.html';
}

// View elements
const homeView = document.getElementById('homeView');
const seatsView = document.getElementById('seatsView');
const booksView = document.getElementById('booksView');

// Navigation cards
const seatsCard = document.getElementById('seatsCard');
const booksCard = document.getElementById('booksCard');

// Back buttons
const backToHomeFromSeats = document.getElementById('backToHomeFromSeats');
const backToHomeFromBooks = document.getElementById('backToHomeFromBooks');

// Common elements
const studentNameEl = document.getElementById('studentName');
const logoutBtn = document.getElementById('logoutBtn');

// Seats elements
const seatGrid = document.getElementById('seatGrid');
const reserveBtn = document.getElementById('reserveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const seatError = document.getElementById('seatError');
const seatSuccess = document.getElementById('seatSuccess');

// Books elements
const availableBooksContainer = document.getElementById('availableBooksContainer');
const noAvailableBooks = document.getElementById('noAvailableBooks');
const availableBooksError = document.getElementById('availableBooksError');
const availableBooksSuccess = document.getElementById('availableBooksSuccess');
const issuedBooksContainer = document.getElementById('issuedBooksContainer');
const noBooksEl = document.getElementById('noBooks');
const bookError = document.getElementById('bookError');
const bookSuccess = document.getElementById('bookSuccess');
const issuedBookCount = document.getElementById('issuedBookCount');

let selectedSeatId = null;
let currentSeatId = studentData ? studentData.seat_id : null;
let currentView = 'home';

studentNameEl.textContent = studentData ? studentData.name : 'Student';

// Navigation functions
const showView = (viewName) => {
  homeView.style.display = viewName === 'home' ? 'block' : 'none';
  seatsView.style.display = viewName === 'seats' ? 'block' : 'none';
  booksView.style.display = viewName === 'books' ? 'block' : 'none';
  currentView = viewName;

  if (viewName === 'seats') {
    fetchSeats();
  } else if (viewName === 'books') {
    fetchAvailableBooks();
    fetchIssuedBooks();
  }
};

seatsCard.addEventListener('click', () => {
  showView('seats');
  seatsCard.style.transform = 'scale(0.98)';
  setTimeout(() => { seatsCard.style.transform = 'scale(1)'; }, 150);
});

booksCard.addEventListener('click', () => {
  showView('books');
  booksCard.style.transform = 'scale(0.98)';
  setTimeout(() => { booksCard.style.transform = 'scale(1)'; }, 150);
});

backToHomeFromSeats.addEventListener('click', () => showView('home'));
backToHomeFromBooks.addEventListener('click', () => showView('home'));

// Add hover effects
seatsCard.addEventListener('mouseenter', () => {
  seatsCard.style.transform = 'translateY(-4px)';
  seatsCard.style.boxShadow = '0 12px 40px rgba(26, 32, 44, 0.15)';
});

seatsCard.addEventListener('mouseleave', () => {
  seatsCard.style.transform = 'translateY(0)';
  seatsCard.style.boxShadow = '0 20px 50px rgba(26, 32, 44, 0.08)';
});

booksCard.addEventListener('mouseenter', () => {
  booksCard.style.transform = 'translateY(-4px)';
  booksCard.style.boxShadow = '0 12px 40px rgba(26, 32, 44, 0.15)';
});

booksCard.addEventListener('mouseleave', () => {
  booksCard.style.transform = 'translateY(0)';
  booksCard.style.boxShadow = '0 20px 50px rgba(26, 32, 44, 0.08)';
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('sl_student');
  window.location.href = 'index.html';
});

const showMessage = (element, message) => {
  element.textContent = message;
  element.style.display = 'block';
};

const hideMessage = (element) => {
  element.style.display = 'none';
  element.textContent = '';
};

// Seats functionality
const selectedSeatInfo = document.getElementById('selectedSeatInfo');

const renderSeats = (seats) => {
  seatGrid.innerHTML = '';
  
  // Find current student's seat
  const studentSeat = seats.find(seat => seat.student_id === studentData.id);
  if (studentSeat) {
    currentSeatId = studentSeat.id;
    cancelBtn.disabled = false;
  } else {
    currentSeatId = null;
    cancelBtn.disabled = true;
  }

  seats.forEach((seat) => {
    const seatEl = document.createElement('div');
    seatEl.classList.add('seat');
    seatEl.dataset.seatId = seat.id;

    // If seat is reserved by another student, make it disabled
    if (seat.is_reserved && seat.student_id !== studentData.id) {
      seatEl.classList.add('disabled');
    }

    // If this is the student's own seat, mark it
    if (seat.student_id === studentData.id) {
      seatEl.classList.add('selected');
    }

    // If this seat is currently selected for reservation
    if (selectedSeatId === seat.id && seat.student_id !== studentData.id) {
      seatEl.style.outline = '3px solid var(--accent-color)';
      seatEl.style.outlineOffset = '2px';
    }

    seatEl.innerHTML = `<span>${seat.seat_number}</span>`;

    seatEl.addEventListener('click', () => {
      // Can't click on seats reserved by others
      if (seat.is_reserved && seat.student_id !== studentData.id) {
        return;
      }

      // If clicking on own seat, select it for cancellation
      if (seat.student_id === studentData.id) {
        selectedSeatId = seat.id;
        selectedSeatInfo.textContent = `Selected: Seat ${seat.seat_number} (Your reserved seat) - Click "Unreserve My Seat" to cancel`;
        reserveBtn.disabled = true;
        cancelBtn.disabled = false;
        renderSeats(seats);
        return;
      }

      // If clicking on available seat, select it for reservation
      if (!seat.is_reserved) {
        selectedSeatId = seat.id;
        selectedSeatInfo.textContent = `Selected: Seat ${seat.seat_number} - Click "Reserve This Seat" to reserve`;
        reserveBtn.disabled = false;
        renderSeats(seats);
        return;
      }
    });

    seatGrid.appendChild(seatEl);
  });

  // Update button states
  if (studentSeat) {
    if (!selectedSeatId || selectedSeatId === studentSeat.id) {
      reserveBtn.disabled = true;
    }
  } else {
    if (!selectedSeatId) {
      reserveBtn.disabled = true;
      selectedSeatInfo.textContent = 'Select a seat to reserve or manage your current reservation';
    }
  }
};

const fetchSeats = async () => {
  hideMessage(seatError);
  hideMessage(seatSuccess);

  try {
    const response = await fetch(`${API_BASE_URL}/seats`);
    const data = await response.json();

    renderSeats(data.seats || []);
  } catch (error) {
    showMessage(seatError, 'Unable to load seats right now.');
  }
};

const reserveSeat = async () => {
  hideMessage(seatError);
  hideMessage(seatSuccess);

  if (!selectedSeatId) {
    showMessage(seatError, 'Please select a seat to reserve.');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/seats/reserve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: studentData.id, seatId: selectedSeatId })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to reserve seat');
    }

    showMessage(seatSuccess, 'Seat reserved successfully!');
    selectedSeatId = null;
    selectedSeatInfo.textContent = 'Select a seat to reserve or manage your current reservation';
    await fetchSeats();
    
    setTimeout(() => {
      hideMessage(seatSuccess);
    }, 3000);
  } catch (error) {
    showMessage(seatError, error.message);
  }
};

const cancelSeat = async () => {
  hideMessage(seatError);
  hideMessage(seatSuccess);

  if (!currentSeatId) {
    showMessage(seatError, 'You do not have a reserved seat.');
    return;
  }

  if (!confirm('Are you sure you want to unreserve your seat?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/seats/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: studentData.id })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to unreserve seat');
    }

    showMessage(seatSuccess, 'Seat unreserved successfully!');
    selectedSeatId = null;
    currentSeatId = null;
    selectedSeatInfo.textContent = 'Select a seat to reserve or manage your current reservation';
    await fetchSeats();
    
    setTimeout(() => {
      hideMessage(seatSuccess);
    }, 3000);
  } catch (error) {
    showMessage(seatError, error.message);
  }
};

reserveBtn.addEventListener('click', reserveSeat);
cancelBtn.addEventListener('click', cancelSeat);

// Books functionality
const fetchAvailableBooks = async () => {
  hideMessage(availableBooksError);
  hideMessage(availableBooksSuccess);

  try {
    const response = await fetch(`${API_BASE_URL}/books/available`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load available books');
    }

    const books = data.books || [];
    availableBooksContainer.innerHTML = '';

    if (!books.length) {
      noAvailableBooks.style.display = 'block';
      return;
    }

    noAvailableBooks.style.display = 'none';

    books.forEach((book) => {
      const card = document.createElement('div');
      card.classList.add('card-item');
      card.innerHTML = `
        <h4>${book.title}</h4>
        <p>by ${book.author}</p>
        <button data-book-id="${book.id}">Issue Book</button>
      `;

      card.querySelector('button').addEventListener('click', async () => {
        await issueBook(book.id);
      });

      availableBooksContainer.appendChild(card);
    });
  } catch (error) {
    showMessage(availableBooksError, error.message);
  }
};

const fetchIssuedBooks = async () => {
  hideMessage(bookError);
  hideMessage(bookSuccess);

  try {
    const response = await fetch(`${API_BASE_URL}/books/issued/${studentData.id}`);
    const data = await response.json();

    issuedBooksContainer.innerHTML = '';
    const issuedBooks = data.issuedBooks || [];

    issuedBookCount.textContent = issuedBooks.length;

    if (!issuedBooks.length) {
      noBooksEl.style.display = 'block';
      return;
    }

    noBooksEl.style.display = 'none';

    issuedBooks.forEach((book) => {
      const card = document.createElement('div');
      card.classList.add('card-item');
      card.innerHTML = `
        <h4>${book.title}</h4>
        <p>by ${book.author}</p>
        <p style="font-size: 13px;">Issued on: ${new Date(book.issue_date).toLocaleDateString()}</p>
        <button class="secondary" data-book-id="${book.book_id}">Return Book</button>
      `;

      card.querySelector('button').addEventListener('click', async () => {
        await returnBook(book.book_id);
      });

      issuedBooksContainer.appendChild(card);
    });
  } catch (error) {
    showMessage(bookError, 'Unable to load issued books.');
  }
};

const issueBook = async (bookId) => {
  hideMessage(availableBooksError);
  hideMessage(availableBooksSuccess);

  try {
    const response = await fetch(`${API_BASE_URL}/books/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: studentData.id, bookId })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to issue book');
    }

    showMessage(availableBooksSuccess, 'Book issued successfully!');
    await fetchAvailableBooks();
    await fetchIssuedBooks();
    
    setTimeout(() => {
      hideMessage(availableBooksSuccess);
    }, 3000);
  } catch (error) {
    showMessage(availableBooksError, error.message);
  }
};

const returnBook = async (bookId) => {
  hideMessage(bookError);
  hideMessage(bookSuccess);

  try {
    const response = await fetch(`${API_BASE_URL}/books/return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: studentData.id, bookId })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to return book');
    }

    showMessage(bookSuccess, 'Book returned successfully.');
    await fetchAvailableBooks();
    await fetchIssuedBooks();
    
    setTimeout(() => {
      hideMessage(bookSuccess);
    }, 3000);
  } catch (error) {
    showMessage(bookError, error.message);
  }
};

// Initialize home view
showView('home');
