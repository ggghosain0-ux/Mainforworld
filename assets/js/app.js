const appState = {
  page: document.body.dataset.page || document.body.id || '',
  theme: localStorage.getItem('hvm_theme') || 'dark',
  session: JSON.parse(localStorage.getItem('hvm_session') || 'null'),
  users: [
    { id: 'U-1024', name: 'Amara Singh', email: 'amara@hvmcloud.com', phone: '+91 98765 43210', registered: '2026-02-18', lastLogin: '2026-06-05', vps: 2, status: 'Active', billing: 'Paid' },
    { id: 'U-1098', name: 'Liam Chen', email: 'liam@hvmcloud.com', phone: '+1 415 333 2211', registered: '2026-01-12', lastLogin: '2026-06-06', vps: 5, status: 'Suspended', billing: 'Pending' },
    { id: 'U-1105', name: 'Nina Park', email: 'nina@hvmcloud.com', phone: '+44 7700 900123', registered: '2026-05-03', lastLogin: '2026-06-05', vps: 1, status: 'Active', billing: 'Paid' },
    { id: 'U-1120', name: 'Omar Malik', email: 'omar@hvmcloud.com', phone: '+971 55 123 7890', registered: '2026-04-24', lastLogin: '2026-06-04', vps: 3, status: 'Active', billing: 'Overdue' },
    { id: 'U-1155', name: 'Sofia Alvarez', email: 'sofia@hvmcloud.com', phone: '+34 612 345 678', registered: '2026-03-09', lastLogin: '2026-06-02', vps: 2, status: 'Active', billing: 'Paid' }
  ],
  vpsList: [
    { id: 'VPS-401', name: 'neo-server', ip: '103.21.34.7', cpu: '8 vCPUs', ram: '16 GB', storage: '200 GB', bandwidth: '5 TB', os: 'Ubuntu 24.04', status: 'Online', node: 'FRA-2' },
    { id: 'VPS-412', name: 'apollo-app', ip: '103.56.20.11', cpu: '4 vCPUs', ram: '8 GB', storage: '120 GB', bandwidth: '3 TB', os: 'Debian 12', status: 'Suspended', node: 'NYC-1' },
    { id: 'VPS-428', name: 'rack-web', ip: '103.95.44.21', cpu: '16 vCPUs', ram: '32 GB', storage: '400 GB', bandwidth: '10 TB', os: 'AlmaLinux 9', status: 'Offline', node: 'SIN-1' },
    { id: 'VPS-441', name: 'quantum-db', ip: '103.76.12.3', cpu: '12 vCPUs', ram: '24 GB', storage: '500 GB', bandwidth: '8 TB', os: 'Rocky Linux 9', status: 'Online', node: 'AMS-3' }
  ],
  nodes: [
    { id: 'NODE-11', name: 'FRA-2', ip: '45.79.233.12', cpu: '64%', ram: '72%', storage: '68%', location: 'Frankfurt, DE', status: 'Healthy' },
    { id: 'NODE-06', name: 'NYC-1', ip: '192.168.12.11', cpu: '49%', ram: '58%', storage: '54%', location: 'New York, US', status: 'Healthy' },
    { id: 'NODE-22', name: 'SIN-1', ip: '203.123.34.5', cpu: '81%', ram: '79%', storage: '84%', location: 'Singapore', status: 'Warning' }
  ],
  invoices: [
    { id: 'INV-9801', amount: '$120.00', user: 'Amara Singh', due: '2026-06-12', status: 'Paid' },
    { id: 'INV-9875', amount: '$420.00', user: 'Liam Chen', due: '2026-06-18', status: 'Pending' },
    { id: 'INV-9912', amount: '$88.00', user: 'Nina Park', due: '2026-06-20', status: 'Refunded' }
  ],
  tickets: [
    { id: 'TCK-6012', subject: 'VPS restart assistance', user: 'Omar Malik', priority: 'High', status: 'Open', date: '2026-06-05' },
    { id: 'TCK-6019', subject: 'Billing discrepancy', user: 'Sofia Alvarez', priority: 'Medium', status: 'Closed', date: '2026-06-03' }
  ],
  backups: [
    { id: 'BKP-305', name: 'neo-server snapshot', vps: 'neo-server', date: '2026-06-04', size: '18 GB' },
    { id: 'BKP-308', name: 'apollo-app weekly', vps: 'apollo-app', date: '2026-06-02', size: '9 GB' }
  ]
};

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('hvm_theme', theme);
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) toggle.textContent = theme === 'dark' ? 'Light' : 'Dark';
}

function showToast(title, message, type = 'info') {
  const container = document.querySelector('.toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<strong>${title}</strong><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('visible'), 50);
  setTimeout(() => toast.remove(), 3800);
}

function openModal(target) {
  const modal = document.querySelector(target);
  if (modal) modal.classList.add('open');
}

function closeModal(target) {
  const modal = document.querySelector(target);
  if (modal) modal.classList.remove('open');
}

function initTheme() {
  setTheme(appState.theme);
  document.querySelectorAll('[data-toggle-theme]').forEach((button) => {
    button.addEventListener('click', () => {
      appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
      setTheme(appState.theme);
    });
  });
}

function initNavigation() {
  document.querySelectorAll('.menu-link').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.menu-link').forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    });
  });
  const mobileMenu = document.querySelector('.mobile-panel');
  const openPanel = document.querySelector('.open-panel');
  const closePanel = document.querySelector('.close-panel');
  if (openPanel && mobileMenu) {
    openPanel.addEventListener('click', () => mobileMenu.classList.add('open'));
  }
  if (closePanel && mobileMenu) {
    closePanel.addEventListener('click', () => mobileMenu.classList.remove('open'));
  }
}

function initModals() {
  document.querySelectorAll('[data-open-modal]').forEach((button) => {
    button.addEventListener('click', () => openModal(button.dataset.openModal));
  });
  document.querySelectorAll('[data-close-modal]').forEach((button) => {
    button.addEventListener('click', () => closeModal(button.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) backdrop.classList.remove('open');
    });
  });
}

function initSearchAndFilters() {
  document.querySelectorAll('.search-input').forEach((input) => {
    input.addEventListener('input', () => {
      const query = input.value.toLowerCase();
      const target = document.querySelector(input.dataset.target);
      if (!target) return;
      target.querySelectorAll('tbody tr').forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
      });
    });
  });
}

function initLogin() {
  const form = document.querySelector('#login-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = form.querySelector('[name="username"]').value.trim();
    const password = form.querySelector('[name="password"]').value.trim();
    const remember = form.querySelector('[name="remember"]').checked;
    const errorMsg = document.querySelector('.login-error');
    if (username === '' || password === '') {
      if (errorMsg) errorMsg.textContent = 'Enter both username and password.';
      return;
    }
    if (errorMsg) errorMsg.textContent = '';
    form.querySelector('button[type="submit"]').textContent = 'Logging in...';
    setTimeout(() => {
      form.querySelector('button[type="submit"]').textContent = 'Login';
      localStorage.setItem('hvm_session', JSON.stringify({ username, remember, loggedIn: true, timestamp: Date.now() }));
      showToast('Welcome back', `Logged in as ${username}.`);
      window.location.href = 'dashboard.html';
    }, 1200);
  });
  const showToggle = document.querySelector('.toggle-password');
  if (showToggle) {
    showToggle.addEventListener('click', () => {
      const pw = form.querySelector('[name="password"]');
      if (pw.type === 'password') {
        pw.type = 'text';
        showToggle.textContent = 'Hide';
      } else {
        pw.type = 'password';
        showToggle.textContent = 'Show';
      }
    });
  }
}

function initCharts() {
  const drawChart = (canvas, data, color) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.clientWidth * window.devicePixelRatio;
    const height = canvas.clientHeight * window.devicePixelRatio;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    const padding = 32 * window.devicePixelRatio;
    const max = Math.max(...data) * 1.1;
    const step = (width - padding * 2) / (data.length - 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * window.devicePixelRatio;
    ctx.fillStyle = color;
    ctx.beginPath();
    data.forEach((value, index) => {
      const x = padding + index * step;
      const y = height - padding - (value / max) * (height - padding * 2);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      ctx.arc(x, y, 4 * window.devicePixelRatio, 0, Math.PI * 2);
    });
    ctx.stroke();
  };
  const revenueCanvas = document.querySelector('#revenue-chart');
  const userCanvas = document.querySelector('#user-chart');
  const usageCanvas = document.querySelector('#usage-chart');
  const cpuCanvas = document.querySelector('#cpu-chart');
  const ramCanvas = document.querySelector('#ram-chart');
  if (revenueCanvas) drawChart(revenueCanvas, [180, 210, 175, 220, 255, 240, 280], 'rgba(108, 99, 255, 0.95)');
  if (userCanvas) drawChart(userCanvas, [40, 52, 68, 80, 96, 112, 120], 'rgba(93, 216, 255, 0.95)');
  if (usageCanvas) drawChart(usageCanvas, [72, 68, 84, 75, 78, 87, 81], 'rgba(255, 174, 66, 0.95)');
  if (cpuCanvas) drawChart(cpuCanvas, [45, 52, 61, 78, 71, 69, 74], 'rgba(98, 230, 151, 0.95)');
  if (ramCanvas) drawChart(ramCanvas, [60, 58, 64, 69, 72, 77, 80], 'rgba(255, 93, 122, 0.95)');
};

function initTables() {
  const statusMap = {
    Active: 'status-pill active',
    Suspended: 'status-pill suspended',
    Online: 'status-pill online',
    Offline: 'status-pill offline',
    Pending: 'status-pill pending',
    Paid: 'status-pill active',
    Overdue: 'status-pill danger'
  };
  document.querySelectorAll('[data-list="users"]').forEach((tbody) => {
    tbody.innerHTML = appState.users.map((user) => {
      return `<tr>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.phone}</td>
        <td>${user.registered}</td>
        <td>${user.lastLogin}</td>
        <td>${user.vps}</td>
        <td><span class="${statusMap[user.status] || 'status-pill'}">${user.status}</span></td>
        <td>${user.billing}</td>
        <td><div class="action-group"><button type="button" data-action="edit-user" data-id="${user.id}">Edit</button><button type="button" data-action="delete-user" data-id="${user.id}">Delete</button></div></td>
      </tr>`;
    }).join('');
  });
  document.querySelectorAll('[data-list="vps"]').forEach((tbody) => {
    tbody.innerHTML = appState.vpsList.map((vps) => {
      return `<tr>
        <td>${vps.name}</td>
        <td>${vps.id}</td>
        <td>${vps.ip}</td>
        <td>${vps.cpu}</td>
        <td>${vps.ram}</td>
        <td>${vps.storage}</td>
        <td>${vps.bandwidth}</td>
        <td>${vps.os}</td>
        <td><span class="${statusMap[vps.status] || 'status-pill'}">${vps.status}</span></td>
        <td>${vps.node}</td>
        <td><div class="action-group"><button type="button" data-action="start-vps" data-id="${vps.id}">Start</button><button type="button" data-action="stop-vps" data-id="${vps.id}">Stop</button></div></td>
      </tr>`;
    }).join('');
  });
  document.querySelectorAll('[data-list="nodes"]').forEach((tbody) => {
    tbody.innerHTML = appState.nodes.map((node) => {
      return `<tr>
        <td>${node.name}</td>
        <td>${node.ip}</td>
        <td>${node.cpu}</td>
        <td>${node.ram}</td>
        <td>${node.storage}</td>
        <td>${node.location}</td>
        <td><span class="status-pill ${node.status === 'Healthy' ? 'active' : node.status === 'Warning' ? 'warning' : 'danger'}">${node.status}</span></td>
        <td><div class="action-group"><button type="button" data-action="restart-node" data-id="${node.id}">Restart</button><button type="button" data-action="shutdown-node" data-id="${node.id}">Shutdown</button></div></td>
      </tr>`;
    }).join('');
  });
  document.querySelectorAll('[data-list="invoices"]').forEach((tbody) => {
    tbody.innerHTML = appState.invoices.map((invoice) => {
      return `<tr>
        <td>${invoice.id}</td>
        <td>${invoice.amount}</td>
        <td>${invoice.user}</td>
        <td>${invoice.due}</td>
        <td><span class="status-pill ${invoice.status === 'Paid' ? 'active' : invoice.status === 'Pending' ? 'warning' : 'danger'}">${invoice.status}</span></td>
        <td><div class="action-group"><button type="button" data-action="pay-invoice" data-id="${invoice.id}">Pay</button><button type="button" data-action="cancel-invoice" data-id="${invoice.id}">Cancel</button></div></td>
      </tr>`;
    }).join('');
  });
}

function initActionHandlers() {
  document.body.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    switch (action) {
      case 'edit-user':
        openModal('#modal-edit-user');
        showToast('User edit', `Editing user ${id}.`);
        break;
      case 'delete-user':
        showToast('Deleted', `Removed user ${id} from the system.`);
        break;
      case 'start-vps':
        showToast('VPS started', `${id} is powering on.`);
        break;
      case 'stop-vps':
        showToast('VPS stopped', `${id} has been stopped.`);
        break;
      case 'restart-node':
        showToast('Node restart', `${id} restart command queued.`);
        break;
      case 'shutdown-node':
        showToast('Node shutdown', `${id} shutdown sequence initialized.`);
        break;
      case 'pay-invoice':
        showToast('Invoice paid', `${id} marked as paid.`);
        break;
      case 'cancel-invoice':
        showToast('Invoice canceled', `${id} canceled successfully.`);
        break;
      default:
        break;
    }
  });
}

function initProfileForm() {
  const form = document.querySelector('#profile-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showToast('Profile saved', 'Your profile changes were saved successfully.');
  });
  const passwordForm = document.querySelector('#password-form');
  if (passwordForm) {
    passwordForm.addEventListener('submit', (event) => {
      event.preventDefault();
      showToast('Password updated', 'Your password was updated successfully.');
    });
  }
}

function initPage() {
  initTheme();
  initNavigation();
  initModals();
  initSearchAndFilters();
  initLogin();
  initCharts();
  initTables();
  initActionHandlers();
  initProfileForm();
}

document.addEventListener('DOMContentLoaded', initPage);
