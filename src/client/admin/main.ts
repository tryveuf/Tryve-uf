/** Adminpanelen (/admin/): inloggning, flikar och laddning av ordrar. */
import {
  AdminOrdersResponseSchema,
  DeleteOrderResponseSchema,
  OkResponseSchema,
  type Order,
  type Role,
  SessionResponseSchema,
  StatusUpdateResponseSchema,
} from '../../shared/apiTypes.ts';
import type { OrderStatus } from '../../shared/orderStatus.ts';
import { ApiError, apiGet, apiPost } from '../api.ts';
import { byId } from '../dom.ts';
import { initOrdersView, replaceOrder, setOrders } from './ordersView.ts';
import { initPosterView } from './posterView.ts';
import { renderSummary } from './summaryView.ts';
import { initSurveyView, loadSurvey } from './surveyView.ts';

const loginView = byId('login-view', HTMLElement);
const appView = byId('app-view', HTMLElement);
const loginForm = byId('login-form', HTMLFormElement);
const loginError = byId('login-error', HTMLParagraphElement);
const roleBadge = byId('role-badge', HTMLSpanElement);
const demoBanner = byId('demo-banner', HTMLParagraphElement);
const loadError = byId('load-error', HTMLParagraphElement);

let orders: Order[] = [];
let posterReady = false;
let surveyLoaded = false;

/**
 * Lokal demo (`vite` utan Netlify): inloggningen och ordrarna kommer annars från
 * Netlify Functions, som inte körs då. I utvecklingsläge visas i stället samma
 * påhittade ordrar som demokontot har (netlify/lib/demoData.ts), och ändringar
 * sparas bara i webbläsarens minne. I den riktiga sajten finns inte det här,
 * eftersom Vite tar bort koden när import.meta.env.DEV är false.
 */
let localDemo = false;

async function startLocalDemo(): Promise<void> {
  const { demoOrders } = await import('../../../netlify/lib/demoData.ts');
  localDemo = true;
  orders = demoOrders();
  showApp('demo');
}

function replaceLocal(order: Order): Order {
  orders = orders.map((o) => (o.orderNumber === order.orderNumber ? order : o));
  replaceOrder(order);
  renderSummary(orders);
  return order;
}

function showLogin(): void {
  appView.hidden = true;
  loginView.hidden = false;
  byId('username', HTMLInputElement).focus();
}

async function loadOrders(): Promise<void> {
  loadError.hidden = true;
  if (localDemo) {
    setOrders(orders);
    renderSummary(orders);
    return;
  }
  try {
    const response = await apiGet('/api/admin/orders', AdminOrdersResponseSchema);
    orders = response.orders;
    setOrders(orders);
    renderSummary(orders);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      showLogin();
      return;
    }
    loadError.textContent = error instanceof Error ? error.message : 'Kunde inte hämta ordrar.';
    loadError.hidden = false;
  }
}

function showApp(role: Role): void {
  loginView.hidden = true;
  appView.hidden = false;
  roleBadge.textContent = role === 'demo' ? 'Demo' : 'Admin';
  demoBanner.hidden = role !== 'demo';
  void loadOrders();
}

async function changeStatus(order: Order, status: OrderStatus): Promise<void> {
  if (localDemo) {
    replaceLocal({ ...order, status });
    return;
  }
  const response = await apiPost(
    '/api/admin/orders/status',
    { orderNumber: order.orderNumber, status },
    StatusUpdateResponseSchema,
  );
  orders = orders.map((o) => (o.orderNumber === response.order.orderNumber ? response.order : o));
  replaceOrder(response.order);
  renderSummary(orders);
}

async function saveTracking(order: Order, trackingNumber: string): Promise<void> {
  if (localDemo) {
    replaceLocal({ ...order, trackingNumber: trackingNumber === '' ? null : trackingNumber });
    return;
  }
  const response = await apiPost(
    '/api/admin/orders/tracking',
    { orderNumber: order.orderNumber, trackingNumber },
    StatusUpdateResponseSchema,
  );
  orders = orders.map((o) => (o.orderNumber === response.order.orderNumber ? response.order : o));
  replaceOrder(response.order);
}

/** Tar bort ordern och laddar om listan, eftersom senare ordrar får nya nummer. */
async function removeOrder(order: Order): Promise<void> {
  if (localDemo) {
    orders = orders.filter((o) => o.orderNumber !== order.orderNumber);
    await loadOrders();
    return;
  }
  await apiPost(
    '/api/admin/orders/delete',
    { orderNumber: order.orderNumber },
    DeleteOrderResponseSchema,
  );
  await loadOrders();
}

function selectTab(name: string): void {
  for (const tab of document.querySelectorAll<HTMLButtonElement>('[role="tab"]')) {
    const selected = tab.dataset['tab'] === name;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(`panel-${tab.dataset['tab'] ?? ''}`);
    if (panel !== null) panel.hidden = !selected;
  }
  // Svaren på marknadsanalysen hämtas första gången fliken öppnas.
  if (name === 'survey' && !surveyLoaded) {
    surveyLoaded = true;
    void loadSurvey();
  }
  if (name === 'qr' && !posterReady) {
    initPosterView();
    posterReady = true;
  }
}

async function login(): Promise<void> {
  if (localDemo) {
    loginForm.reset();
    await startLocalDemo();
    return;
  }
  const data = new FormData(loginForm);
  const button = loginForm.querySelector('button');
  loginError.hidden = true;
  if (button !== null) button.disabled = true;
  try {
    const response = await apiPost(
      '/api/admin/login',
      { username: data.get('username'), password: data.get('password') },
      SessionResponseSchema,
    );
    loginForm.reset();
    showApp(response.role);
  } catch (error) {
    loginError.textContent = error instanceof Error ? error.message : 'Inloggningen misslyckades.';
    loginError.hidden = false;
  } finally {
    if (button !== null) button.disabled = false;
  }
}

async function init(): Promise<void> {
  initOrdersView(changeStatus, saveTracking, removeOrder);
  initSurveyView();
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    void login();
  });
  byId('logout', HTMLButtonElement).addEventListener('click', () => {
    void apiPost('/api/admin/logout', {}, OkResponseSchema)
      .catch(() => null)
      .finally(() => {
        orders = [];
        setOrders([]);
        showLogin();
      });
  });
  byId('refresh', HTMLButtonElement).addEventListener('click', () => {
    void loadOrders();
    if (surveyLoaded) void loadSurvey();
  });
  for (const tab of document.querySelectorAll<HTMLButtonElement>('[role="tab"]')) {
    tab.addEventListener('click', () => {
      selectTab(tab.dataset['tab'] ?? 'orders');
    });
  }

  try {
    const session = await apiGet('/api/admin/me', SessionResponseSchema);
    showApp(session.role);
  } catch (error) {
    const loggedOut = error instanceof ApiError && error.status === 401;
    if (import.meta.env.DEV && !loggedOut) {
      await startLocalDemo();
      return;
    }
    showLogin();
  }
}

void init();
