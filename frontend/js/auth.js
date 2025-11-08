const API_BASE_URL = 'http://localhost:5000';

const tabs = document.querySelectorAll('#loginTabs .tab');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

let activeTab = 'student';

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    activeTab = tab.dataset.tab;
    loginError.style.display = 'none';
  });
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.style.display = 'none';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!email || !password) {
    loginError.textContent = 'Email and password are required.';
    loginError.style.display = 'block';
    return;
  }

  const endpoint = activeTab === 'student' ? '/auth/student-login' : '/auth/admin-login';

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.details ? `${data.error}: ${data.details}` : data.error;
      throw new Error(errorMsg || 'Unable to log in');
    }

    if (activeTab === 'student') {
      localStorage.setItem('sl_student', JSON.stringify(data.student));
      window.location.href = 'student.html';
    } else {
      localStorage.setItem('sl_admin', JSON.stringify(data.admin));
      window.location.href = 'admin.html';
    }
  } catch (error) {
    loginError.textContent = error.message || 'Unable to connect to server. Make sure the backend is running on http://localhost:5000';
    loginError.style.display = 'block';
    console.error('Login error:', error);
  }
});

