const API_BASE_URL = 'http://localhost:5000';

const adminData = JSON.parse(localStorage.getItem('sl_admin'));

if (!adminData) {
  window.location.href = 'index.html';
}

const logoutBtn = document.getElementById('adminLogoutBtn');
const statsGrid = document.getElementById('statsGrid');
const statsError = document.getElementById('statsError');
const adminSeatGrid = document.getElementById('adminSeatGrid');
const seatInfoText = document.getElementById('seatInfoText');
const seatError = document.getElementById('seatError');
const issuedBooksContainer = document.getElementById('issuedBooksContainer');
const issuedBooksError = document.getElementById('issuedBooksError');
const issuedBooksSuccess = document.getElementById('issuedBooksSuccess');
const addBookForm = document.getElementById('addBookForm');
const bookAddSuccess = document.getElementById('bookAddSuccess');
const bookAddError = document.getElementById('bookAddError');
const booksTableBody = document.getElementById('booksTableBody');

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('sl_admin');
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

const renderStats = (stats) => {
  statsGrid.innerHTML = '';
  const statItems = [
    { label: 'Total Students', value: stats.totalStudents },
    { label: 'Total Books', value: stats.totalBooks },
    { label: 'Seats Reserved', value: stats.totalSeatsReserved },
    { label: 'Seats Available', value: stats.totalSeatsAvailable }
  ];

  statItems.forEach((item) => {
    const card = document.createElement('div');
    card.classList.add('stat-card');
    card.innerHTML = `
      <h3>${item.label}</h3>
      <p>${item.value}</p>
    `;
    statsGrid.appendChild(card);
  });
};

const fetchStats = async () => {
  hideMessage(statsError);
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load stats');
    }

    renderStats(data);
  } catch (error) {
    showMessage(statsError, error.message);
  }
};

const renderBooks = (books) => {
  booksTableBody.innerHTML = '';

  if (!books.length) {
    const row = document.createElement('tr');
    row.innerHTML = `<td colspan="4" style="text-align:center; color: var(--muted-text);">No books available.</td>`;
    booksTableBody.appendChild(row);
    return;
  }

  books.forEach((book) => {
    const row = document.createElement('tr');
    const statusText = book.is_issued 
      ? `Issued to ${book.student_name || 'Unknown'} (${book.student_email || 'N/A'})` 
      : 'Available';
    
    row.innerHTML = `
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${statusText}</td>
      <td>
        <button class="danger" data-book-id="${book.id}" ${book.is_issued ? 'disabled' : ''}>Delete</button>
      </td>
    `;

    row.querySelector('button').addEventListener('click', async () => {
      await deleteBook(book.id);
    });

    booksTableBody.appendChild(row);
  });
};

const fetchBooks = async () => {
  hideMessage(bookAddError);
  hideMessage(bookAddSuccess);
  try {
    const response = await fetch(`${API_BASE_URL}/books/list`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load books');
    }

    renderBooks(data.books || []);
  } catch (error) {
    showMessage(bookAddError, error.message);
  }
};

const addBook = async (title, author) => {
  hideMessage(bookAddError);
  hideMessage(bookAddSuccess);
  try {
    const response = await fetch(`${API_BASE_URL}/books/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to add book');
    }

    showMessage(bookAddSuccess, 'Book added successfully.');
    addBookForm.reset();
    fetchBooks();
  } catch (error) {
    showMessage(bookAddError, error.message);
  }
};

const deleteBook = async (bookId) => {
  hideMessage(bookAddError);
  hideMessage(bookAddSuccess);
  try {
    const response = await fetch(`${API_BASE_URL}/books/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to delete book');
    }

    showMessage(bookAddSuccess, 'Book deleted successfully.');
    fetchBooks();
  } catch (error) {
    showMessage(bookAddError, error.message);
  }
};

const renderIssuedBooks = (issuedBooks) => {
  issuedBooksContainer.innerHTML = '';

  if (!issuedBooks || issuedBooks.length === 0) {
    issuedBooksContainer.innerHTML = '<p style="color: var(--muted-text); text-align: center;">No books are currently issued.</p>';
    return;
  }

  const table = document.createElement('table');
  table.style.width = '100%';
  table.style.marginTop = '16px';

  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr>
      <th>Book Title</th>
      <th>Author</th>
      <th>Student Name</th>
      <th>Student Email</th>
      <th>Issue Date</th>
      <th>Actions</th>
    </tr>
  `;
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  issuedBooks.forEach((issue) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${issue.book_title}</td>
      <td>${issue.book_author}</td>
      <td>${issue.student_name}</td>
      <td>${issue.student_email}</td>
      <td>${new Date(issue.issue_date).toLocaleDateString()}</td>
      <td>
        <button class="secondary" data-book-id="${issue.book_id}" data-student-id="${issue.student_id}">
          Un-reserve Book
        </button>
      </td>
    `;

    row.querySelector('button').addEventListener('click', async () => {
      await unReserveBook(issue.book_id);
    });

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  issuedBooksContainer.appendChild(table);
};

const fetchIssuedBooks = async () => {
  hideMessage(issuedBooksError);
  hideMessage(issuedBooksSuccess);
  try {
    const response = await fetch(`${API_BASE_URL}/books/issued`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load issued books');
    }

    renderIssuedBooks(data.issuedBooks || []);
  } catch (error) {
    showMessage(issuedBooksError, error.message);
    issuedBooksContainer.innerHTML = '<p style="color: var(--danger-color);">Error loading issued books.</p>';
  }
};

const unReserveBook = async (bookId) => {
  hideMessage(issuedBooksError);
  hideMessage(issuedBooksSuccess);

  if (!confirm('Are you sure you want to un-reserve this book?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/books/admin-return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to un-reserve book');
    }

    showMessage(issuedBooksSuccess, 'Book un-reserved successfully.');
    await fetchIssuedBooks();
    await fetchBooks();
    await fetchStats();
  } catch (error) {
    showMessage(issuedBooksError, error.message);
  }
};

addBookForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();

  if (!title || !author) {
    showMessage(bookAddError, 'Both title and author are required.');
    return;
  }

  addBook(title, author);
});

const renderAdminSeats = (seats) => {
  adminSeatGrid.innerHTML = '';
  let firstSeatInfoSet = false;

  seats.forEach((seat, index) => {
    const seatEl = document.createElement('div');
    seatEl.classList.add('seat');
    
    // Available seats are black, reserved seats are grey
    if (seat.is_reserved) {
      seatEl.classList.add('disabled');
    }

    seatEl.innerHTML = `<span>${seat.seat_number}</span>`;

    seatEl.addEventListener('click', () => {
      // Update seat info
      if (seat.is_reserved && seat.student_id) {
        seatInfoText.innerHTML = `
          <strong>Seat ${seat.seat_number}</strong><br>
          Status: <span style="color: var(--danger-color);">Reserved</span><br>
          Student: ${seat.student_name || 'Unknown'}<br>
          Email: ${seat.student_email || 'N/A'}
        `;
      } else {
        seatInfoText.innerHTML = `
          <strong>Seat ${seat.seat_number}</strong><br>
          Status: <span style="color: var(--accent-color);">Available</span><br>
          No student assigned
        `;
      }
    });

    // Show info on first seat by default
    if (!firstSeatInfoSet && index === 0) {
      firstSeatInfoSet = true;
      if (seat.is_reserved && seat.student_id) {
        seatInfoText.innerHTML = `
          <strong>Seat ${seat.seat_number}</strong><br>
          Status: <span style="color: var(--danger-color);">Reserved</span><br>
          Student: ${seat.student_name || 'Unknown'}<br>
          Email: ${seat.student_email || 'N/A'}
        `;
      } else {
        seatInfoText.innerHTML = `
          <strong>Seat ${seat.seat_number}</strong><br>
          Status: <span style="color: var(--accent-color);">Available</span><br>
          No student assigned
        `;
      }
    }

    adminSeatGrid.appendChild(seatEl);
  });
};

const fetchAdminSeats = async () => {
  hideMessage(seatError);
  try {
    const response = await fetch(`${API_BASE_URL}/seats`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load seats');
    }

    renderAdminSeats(data.seats || []);
  } catch (error) {
    showMessage(seatError, error.message);
  }
};

fetchStats();
fetchBooks();
fetchIssuedBooks();
fetchAdminSeats();


