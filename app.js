/* Casha POS Admin Portal — static prototype.
   Vue 3 + Vue Router + Element Plus + ECharts loaded via global CDN scripts. */
(function () {
  const { createApp, ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick, h } = Vue;
  const { createRouter, createWebHashHistory, useRouter, useRoute, RouterView, RouterLink } = VueRouter;
  const { ElMessage, ElMessageBox } = ElementPlus;
  const api = MockData.api;

  // ===== Auth (in-memory only — no real token) =====
  const authState = reactive({
    profile: null, // { name, account, roles, defaultPath, menus[] }
  });
  const isLoggedIn = () => !!authState.profile;
  const setAuth = (p) => { authState.profile = p; };
  const clearAuth = () => { authState.profile = null; };

  // ===== Components =====
  const HeaderBar = {
    setup() {
      const router = useRouter();
      const logout = () => {
        clearAuth();
        router.push('/login');
        ElMessage.success('已登出');
      };
      return () => h('header', { class: 'header' }, [
        h('img', { src: './assets/casha_logo.png', alt: 'Casha', class: 'header-logo' }),
        h('div', { class: 'header-right' }, [
          h('span', { class: 'demo-badge' }, 'PROTOTYPE'),
          h('span', { class: 'header-tag' }, authState.profile?.roles || ''),
          h('span', { class: 'header-tag' }, authState.profile?.name || ''),
          h(ElementPlus.ElDropdown, { placement: 'bottom-end' }, {
            default: () => h(ElementPlus.ElButton, { plain: true }, { default: () => '操作 / Settings' }),
            dropdown: () => h(ElementPlus.ElDropdownMenu, null, {
              default: () => h(ElementPlus.ElDropdownItem, { onClick: logout }, { default: () => '登出 / Logout' }),
            }),
          }),
        ]),
      ]);
    },
  };

  const SideBar = {
    setup() {
      const route = useRoute();
      const router = useRouter();
      const goHome = () => router.push(authState.profile?.defaultPath || '/login');
      return () => h('aside', { class: 'sidebar' }, [
        h('div', { class: 'home-item', onClick: goHome }, ['🏠 ', 'Dashboard']),
        h('ul', null, (authState.profile?.menus || []).map(menu =>
          h('li', { key: menu.id }, [
            h('div', { class: 'group-title' }, menu.name),
            h('ul', null, (menu.children || []).map(child =>
              h('li', { key: child.id },
                h(RouterLink, {
                  to: child.routePath,
                  class: { active: route.path === child.routePath },
                }, { default: () => child.name }),
              ),
            )),
          ]),
        )),
      ]);
    },
  };

  const MainLayout = {
    components: { HeaderBar, SideBar, RouterView },
    template: `
      <div class="layout">
        <div class="demo-banner">
          <span>📦 這是純前端 prototype，所有資料皆為寫死 (hardcoded)，無串接後端 API。</span>
          <a href="https://github.com/Williamrightone/casha-pos" target="_blank" rel="noopener">GitHub Repo →</a>
        </div>
        <HeaderBar />
        <div class="layout-main">
          <div class="sidebar-wrapper"><SideBar /></div>
          <div class="layout-content"><router-view /></div>
        </div>
      </div>`,
  };

  // ===== Login =====
  const Login = {
    setup() {
      const router = useRouter();
      const account = ref('');
      const password = ref('demo1234');
      const loading = ref(false);
      const handleLogin = async (overrideAccount) => {
        const acct = overrideAccount || account.value;
        if (!acct) return ElMessage.warning('請輸入帳號');
        loading.value = true;
        try {
          const profile = await api.login(acct);
          setAuth(profile);
          router.push(profile.defaultPath);
          ElMessage.success(`歡迎，${profile.name}`);
        } catch (e) {
          ElMessage.error(e.message || '登入失敗');
        } finally {
          loading.value = false;
        }
      };
      return { account, password, loading, handleLogin };
    },
    template: `
      <div class="login-wrapper">
        <div class="login-left">
          <img src="./assets/casha_logo.png" alt="Casha" class="login-logo" />
          <div class="login-form">
            <h2>Admin Portal · 展開你的業務</h2>
            <div class="form-group">
              <label>電子郵件 / 帳號</label>
              <input class="form-input" v-model="account" placeholder="platform.admin / rest.admin / branch.admin" />
            </div>
            <div class="form-group">
              <label>密碼</label>
              <input type="password" class="form-input" v-model="password" placeholder="任意字串即可" />
            </div>
            <button class="login-button" :disabled="loading" @click="handleLogin()">
              {{ loading ? '登入中…' : '登入' }}
            </button>

            <div class="muted" style="text-align:center; font-size:0.85rem;">— 或一鍵以指定角色登入 —</div>
            <div class="role-quick">
              <button @click="handleLogin('platform.admin')">平台管理員</button>
              <button @click="handleLogin('rest.admin')">餐廳管理員</button>
              <button @click="handleLogin('branch.admin')">分店管理員</button>
            </div>

            <div class="demo-hint">
              這是 GitHub Pages 純前端 demo，所有資料寫死、不會打到任何後端 API。<br />
              三個帳號：<b>platform.admin</b> / <b>rest.admin</b> / <b>branch.admin</b>，密碼可任意輸入。
            </div>
          </div>
        </div>
        <div class="login-right">
          <div class="login-right-inner">
            <h3>Casha POS</h3>
            <p>專為 F&amp;B 打造的 SaaS 系統<br/>後台管理 / 點餐系統 / KDS 廚房顯示<br/>消費者掃碼自助點餐</p>
            <p style="margin-top:2rem; font-size:0.85rem; color:#666;">
              Spring Boot 3.4.8 · Spring Cloud 2024 · Vue 3 · Element Plus
            </p>
          </div>
        </div>
      </div>`,
  };

  const NotFound = {
    template: `<div class="page"><h2>404 — 頁面不存在</h2><p>該路徑不在 prototype 中。</p></div>`,
  };

  // ===== Helpers =====
  const moneyFmt = (n) => 'NT$ ' + Number(n || 0).toLocaleString();
  const useEcharts = (refEl, optGetter) => {
    let inst = null;
    const draw = () => {
      if (!refEl.value) return;
      if (!inst) inst = echarts.init(refEl.value);
      inst.setOption(optGetter());
    };
    const onResize = () => inst && inst.resize();
    onMounted(() => { draw(); window.addEventListener('resize', onResize); });
    onBeforeUnmount(() => { window.removeEventListener('resize', onResize); inst && inst.dispose(); });
    watch(optGetter, draw, { deep: true });
    return { redraw: draw };
  };

  // ===== Platform Dashboard =====
  const PlatformDashboard = {
    setup() {
      const data = ref(null);
      const loading = ref(false);
      const trendRef = ref(null);
      const stackRef = ref(null);
      const reload = async () => {
        loading.value = true;
        try { data.value = await api.findPlatformHealth(); } finally { loading.value = false; }
      };
      const kpiCards = computed(() => {
        const k = data.value?.kpi;
        if (!k) return [];
        const pct = (v) => `${(v || 0).toFixed(2)}%`;
        const min = (v) => v == null ? '-' : `${Math.round(v)} 分`;
        const sec = (v) => v == null ? '-' : `${Math.round(v)} 秒`;
        const num = (v) => Number(v || 0).toLocaleString();
        return [
          { label: '付款成功率', value: pct(k.successRate) },
          { label: '退款率', value: pct(k.refundRate) },
          { label: '取消率', value: pct(k.cancelRate) },
          { label: '未付款訂單數', value: num(k.unpaidOrders) },
          { label: '等待時間 p50', value: min(k.unpaidAgingP50Min), sub: '中位數' },
          { label: '等待時間 p90', value: min(k.unpaidAgingP90Min) },
          { label: '等待時間最大', value: min(k.unpaidAgingMaxMin) },
          { label: 'TTFP 中位數', value: sec(k.ttfpMedianSec), sub: '僅已付款' },
        ];
      });
      useEcharts(trendRef, () => {
        const t = data.value?.trends || [];
        return {
          tooltip: { trigger: 'axis' },
          legend: { data: ['Success %', 'Refund %', 'Cancel %'] },
          grid: { left: 30, right: 20, top: 40, bottom: 30, containLabel: true },
          xAxis: { type: 'category', data: t.map(p => p.date) },
          yAxis: { type: 'value', name: '%' },
          series: [
            { name: 'Success %', type: 'line', smooth: true, data: t.map(p => p.successRate) },
            { name: 'Refund %', type: 'line', smooth: true, data: t.map(p => p.refundRate) },
            { name: 'Cancel %', type: 'line', smooth: true, data: t.map(p => p.cancelRate) },
          ],
        };
      });
      useEcharts(stackRef, () => {
        const t = data.value?.trends || [];
        const unpaid = t.map(p => Math.max(0, 100 - (p.successRate + p.refundRate + p.cancelRate)));
        return {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 0, data: ['UNPAID %', 'REFUND %', 'CANCELED %'] },
          grid: { left: 30, right: 20, top: 40, bottom: 30, containLabel: true },
          xAxis: { type: 'category', data: t.map(p => p.date) },
          yAxis: { type: 'value', name: '%' },
          series: [
            { name: 'UNPAID %', type: 'bar', stack: 'rate', data: unpaid },
            { name: 'REFUND %', type: 'bar', stack: 'rate', data: t.map(p => p.refundRate) },
            { name: 'CANCELED %', type: 'bar', stack: 'rate', data: t.map(p => p.cancelRate) },
          ],
        };
      });
      onMounted(reload);
      return { data, loading, kpiCards, trendRef, stackRef, reload };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <div>
            <h2>Health &amp; Risk（健康與風險｜Platform）</h2>
            <div class="page-sub">
              <el-tag type="info" size="small">平台：Casha Platform</el-tag>
              <el-tag type="success" size="small" v-if="data">區間：{{ data.trends[0].date }} ~ {{ data.trends[data.trends.length-1].date }}</el-tag>
            </div>
          </div>
          <el-button :loading="loading" @click="reload" plain>重新查詢</el-button>
        </div>

        <el-row :gutter="12" class="kpi-row" v-loading="loading">
          <el-col v-for="(k, i) in kpiCards" :key="i" :span="3">
            <el-card shadow="never" class="kpi-card">
              <div class="kpi-title">{{ k.label }}</div>
              <div class="kpi-value">{{ k.value }}</div>
              <div class="kpi-sub" v-if="k.sub">{{ k.sub }}</div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="12" class="row-gap">
          <el-col :span="16">
            <el-card shadow="never" class="chart-card" v-loading="loading">
              <div class="card-title">付款健康趨勢（按日）</div>
              <div ref="trendRef" class="chart"></div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="never" class="chart-card" v-loading="loading">
              <div class="card-title">異常比例堆疊</div>
              <div ref="stackRef" class="chart"></div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="12" class="row-gap">
          <el-col :span="12">
            <el-card shadow="never">
              <div class="card-title">高齡未付款清單（Top Aging UNPAID）</div>
              <el-table :data="data?.unpaidAgingTop || []" height="280" border size="small">
                <el-table-column prop="agingMinutes" label="等待(分)" width="100" />
                <el-table-column prop="orderId" label="訂單ID" width="110" />
                <el-table-column prop="restaurantId" label="餐廳ID" width="100" />
                <el-table-column prop="branchId" label="分店ID" width="100" />
                <el-table-column prop="paymentMethod" label="支付方式" />
                <el-table-column prop="createdAt" label="建立時間" width="160" />
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="never">
              <div class="card-title">資料缺漏清單（Data Gaps）</div>
              <el-table :data="data?.gaps || []" height="280" border size="small">
                <el-table-column prop="type" label="類型" width="160" />
                <el-table-column prop="name" label="名稱" />
                <el-table-column prop="restaurantId" label="餐廳ID" width="100" />
                <el-table-column prop="branchId" label="分店ID" width="100" />
                <el-table-column prop="updatedAt" label="最後更新" width="160" />
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </div>`,
  };

  // ===== Platform Restaurant Mgmt =====
  const PlatformRestaurantMgmt = {
    setup() {
      const list = ref([]);
      const loading = ref(false);
      const dialogVisible = ref(false);
      const form = reactive({ name: '', code: '', taxId: '', industryType: '' });
      const reload = async () => {
        loading.value = true;
        try { list.value = await api.queryRestaurants(); } finally { loading.value = false; }
      };
      const openCreate = () => {
        Object.assign(form, { name: '', code: '', taxId: '', industryType: '' });
        dialogVisible.value = true;
      };
      const submitCreate = async () => {
        if (!form.name || !form.code) return ElMessage.warning('餐廳名稱與代碼為必填');
        await api.createRestaurant({ ...form });
        dialogVisible.value = false;
        ElMessage.success(`已新增餐廳「${form.name}」(prototype 內存)`);
        reload();
      };
      onMounted(reload);
      return { list, loading, dialogVisible, form, openCreate, submitCreate };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>餐廳管理</h2>
          <el-button type="primary" @click="openCreate">新增餐廳</el-button>
        </div>
        <el-table :data="list" border v-loading="loading">
          <el-table-column prop="name" label="名稱" />
          <el-table-column prop="code" label="代碼" width="140" />
          <el-table-column prop="industryType" label="業態" width="160" />
          <el-table-column prop="taxId" label="統一編號" width="140">
            <template #default="{ row }">{{ row.taxId || '-' }}</template>
          </el-table-column>
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag :type="row.isActive === 1 ? 'success' : 'danger'" size="small">
                {{ row.isActive === 1 ? '啟用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="管理" width="180">
            <template #default>
              <el-button size="small" type="primary" disabled>編輯</el-button>
              <el-button size="small" type="danger" disabled>刪除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-dialog v-model="dialogVisible" title="新增餐廳" width="480px">
          <el-form label-width="100px">
            <el-form-item label="餐廳名稱"><el-input v-model="form.name" placeholder="例：一風堂拉麵" /></el-form-item>
            <el-form-item label="代碼"><el-input v-model="form.code" placeholder="例：IPPUDO" /></el-form-item>
            <el-form-item label="業態"><el-input v-model="form.industryType" placeholder="例：日式拉麵" /></el-form-item>
            <el-form-item label="統一編號"><el-input v-model="form.taxId" /></el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitCreate">送出</el-button>
          </template>
        </el-dialog>
      </div>`,
  };

  // ===== Platform Role Mgmt (bind/unbind permissions) =====
  const PlatformRoleMgmt = {
    setup() {
      const roles = ref([]);
      const permissions = ref([]);
      const currentRoleId = ref(null);
      const loading = ref(false);
      const reload = async () => {
        loading.value = true;
        try {
          const [r, p] = await Promise.all([api.queryRoles(), api.queryPermissions()]);
          roles.value = r;
          permissions.value = p;
          if (!currentRoleId.value) currentRoleId.value = r[0]?.id;
        } finally { loading.value = false; }
      };
      const currentRole = computed(() => roles.value.find(r => r.id === currentRoleId.value));
      const bound = computed(() => {
        const role = currentRole.value;
        if (!role) return [];
        return permissions.value.filter(p => role.boundPermissionIds.includes(p.id));
      });
      const unbound = computed(() => {
        const role = currentRole.value;
        if (!role) return [];
        return permissions.value.filter(p => !role.boundPermissionIds.includes(p.id) && p.scope === role.scope);
      });
      const bind = async (permissionId) => {
        await api.bindPermission(currentRoleId.value, permissionId);
        ElMessage.success('已綁定');
        reload();
      };
      const unbind = async (permissionId) => {
        await api.unbindPermission(currentRoleId.value, permissionId);
        ElMessage.success('已解除綁定');
        reload();
      };
      const scopeTagType = (scope) => ({ PLATFORM: 'danger', RESTAURANT: 'warning', BRANCH: 'success' }[scope] || 'info');
      onMounted(reload);
      return { roles, permissions, currentRoleId, currentRole, bound, unbound, loading, bind, unbind, scopeTagType };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>角色管理 · 權限綁定</h2>
          <span class="muted">點上方角色 → 在下方左右區塊調整綁定</span>
        </div>

        <div class="role-bind-layout">
          <div class="role-bar">
            <div
              v-for="r in roles"
              :key="r.id"
              class="role-btn"
              :class="{ active: r.id === currentRoleId }"
              @click="currentRoleId = r.id">
              <div class="role-name">{{ r.name }}</div>
              <el-tag :type="scopeTagType(r.scope)" size="small">{{ r.scope }}</el-tag>
            </div>
          </div>

          <div class="bind-panels">
            <div class="bind-panel">
              <div class="bind-panel-title">已綁定權限（點 × 解除）</div>
              <el-table :data="bound" border height="380" size="small">
                <el-table-column prop="code" label="權限碼" min-width="220" />
                <el-table-column prop="name" label="權限名稱" min-width="160" />
                <el-table-column label="操作" width="80">
                  <template #default="{ row }">
                    <el-button type="danger" size="small" plain @click="unbind(row.id)">×</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="bind-panel">
              <div class="bind-panel-title">同 scope 可綁定的權限（點 + 加入）</div>
              <el-table :data="unbound" border height="380" size="small">
                <el-table-column prop="code" label="權限碼" min-width="220" />
                <el-table-column prop="name" label="權限名稱" min-width="160" />
                <el-table-column label="操作" width="80">
                  <template #default="{ row }">
                    <el-button type="primary" size="small" plain @click="bind(row.id)">+</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>`,
  };

  // ===== Platform Permission Mgmt (read-only list) =====
  const PlatformPermissionMgmt = {
    setup() {
      const list = ref([]);
      const keyword = ref('');
      const filtered = computed(() => {
        const k = keyword.value.trim().toLowerCase();
        if (!k) return list.value;
        return list.value.filter(p => p.code.toLowerCase().includes(k) || p.name.includes(keyword.value));
      });
      onMounted(async () => { list.value = await api.queryPermissions(); });
      return { list, filtered, keyword };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>權限管理</h2>
        </div>
        <div class="filters">
          <el-input v-model="keyword" placeholder="搜尋權限碼或名稱" clearable style="width:280px" />
        </div>
        <el-table :data="filtered" border>
          <el-table-column prop="code" label="權限碼" width="320" />
          <el-table-column prop="name" label="名稱" />
          <el-table-column prop="scope" label="作用範圍" width="160">
            <template #default="{ row }">
              <el-tag size="small" :type="row.scope === 'PLATFORM' ? 'danger' : (row.scope === 'RESTAURANT' ? 'warning' : 'success')">
                {{ row.scope }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>`,
  };

  // ===== Platform Function Mgmt (tree) =====
  const PlatformFunctionMgmt = {
    setup() {
      const tree = ref([]);
      onMounted(async () => { tree.value = await api.queryFunctionMenus(); });
      const flat = computed(() => {
        const out = [];
        tree.value.forEach(node => {
          out.push({ ...node, _level: 1 });
          (node.children || []).forEach(c => out.push({ ...c, _level: 2 }));
        });
        return out;
      });
      return { tree, flat };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>功能選單管理</h2>
          <span class="muted">前端「權限即菜單」設計：route 與 permission_code 綁定</span>
        </div>
        <el-table :data="flat" border row-key="id">
          <el-table-column label="名稱" min-width="240">
            <template #default="{ row }">
              <span :style="{ paddingLeft: ((row._level - 1) * 24) + 'px' }">
                {{ row._level === 2 ? '└─ ' : '' }}{{ row.name }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="類型" width="100">
            <template #default="{ row }">
              <el-tag size="small" :type="row.type === 'PAGE' ? 'primary' : 'info'">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="visibleScope" label="可見範圍" width="130" />
          <el-table-column prop="routePath" label="路由" min-width="200">
            <template #default="{ row }">{{ row.routePath || '-' }}</template>
          </el-table-column>
          <el-table-column prop="permissionCode" label="關聯權限" min-width="220">
            <template #default="{ row }">{{ row.permissionCode || '-' }}</template>
          </el-table-column>
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag :type="row.isActive === 1 ? 'success' : 'danger'" size="small">
                {{ row.isActive === 1 ? '啟用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>`,
  };

  // ===== Restaurant Dashboard =====
  const RestaurantDashboard = {
    setup() {
      const data = ref(null);
      const loading = ref(false);
      const hourlyRef = ref(null);
      const paymentRef = ref(null);
      const occupancyRef = ref(null);
      const reload = async () => {
        loading.value = true;
        try { data.value = await api.findRestaurantToday(); } finally { loading.value = false; }
      };
      const kpiCards = computed(() => {
        const k = data.value?.kpi;
        if (!k) return [];
        return [
          { label: '訂單數', value: k.orderCount.toLocaleString() },
          { label: '已付款', value: k.paidOrderCount.toLocaleString() },
          { label: 'GMV', value: moneyFmt(k.gmv) },
          { label: '客單價', value: moneyFmt(k.avgTicket) },
          { label: '取消率', value: k.cancelRate.toFixed(2) + '%' },
          { label: '退款率', value: k.refundRate.toFixed(2) + '%' },
          { label: '未付款訂單', value: k.unpaidOrders.toLocaleString() },
          { label: 'TTFP 中位', value: Math.round(k.ttfpMedianSec) + ' 秒' },
        ];
      });
      useEcharts(hourlyRef, () => {
        const h = data.value?.hourly || [];
        return {
          tooltip: { trigger: 'axis' },
          legend: { data: ['Orders', 'GMV'] },
          grid: { left: 30, right: 50, top: 40, bottom: 30, containLabel: true },
          xAxis: { type: 'category', data: h.map(p => p.hour) },
          yAxis: [
            { type: 'value', name: 'Orders', position: 'left' },
            { type: 'value', name: 'GMV', position: 'right' },
          ],
          series: [
            { name: 'Orders', type: 'bar', data: h.map(p => p.orders) },
            { name: 'GMV', type: 'line', smooth: true, yAxisIndex: 1, data: h.map(p => p.gmv) },
          ],
        };
      });
      useEcharts(paymentRef, () => {
        const p = data.value?.payment || [];
        return {
          tooltip: { trigger: 'item' },
          legend: { bottom: 0 },
          series: [{
            type: 'pie',
            radius: ['45%', '70%'],
            label: { formatter: '{b}\n{d}%' },
            data: p.map(x => ({ name: x.name, value: x.value, itemStyle: { color: x.color } })),
          }],
        };
      });
      useEcharts(occupancyRef, () => {
        const o = data.value?.occupancy;
        return {
          series: [{
            type: 'gauge',
            min: 0, max: 100,
            progress: { show: true, width: 18 },
            axisLine: { lineStyle: { width: 18 } },
            pointer: { width: 5 },
            detail: { formatter: '{value}%', fontSize: 22, offsetCenter: [0, '70%'] },
            data: [{ value: o ? +o.occupancyRate.toFixed(2) : 0, name: '占用率' }],
          }],
        };
      });
      const pct = (v) => (v == null ? '-' : `${(+v).toFixed(2)}%`);
      onMounted(reload);
      return { data, loading, kpiCards, hourlyRef, paymentRef, occupancyRef, reload, pct };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <div>
            <h2>餐廳今日總覽（Restaurant · Today）</h2>
            <div class="page-sub" v-if="data">
              <el-tag type="success" size="small">營業日：{{ data.bizDate }}</el-tag>
              <el-tag type="info" size="small">餐廳：{{ data.restaurantName }}</el-tag>
            </div>
          </div>
          <el-button :loading="loading" @click="reload" plain>重新整理</el-button>
        </div>

        <el-row :gutter="12" class="kpi-row" v-loading="loading">
          <el-col v-for="(k, i) in kpiCards" :key="i" :span="3">
            <el-card shadow="never" class="kpi-card">
              <div class="kpi-title">{{ k.label }}</div>
              <div class="kpi-value">{{ k.value }}</div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="12" class="row-gap">
          <el-col :span="16">
            <el-card shadow="never" class="chart-card" v-loading="loading">
              <div class="card-title">小時趨勢（Orders vs GMV）</div>
              <div ref="hourlyRef" class="chart"></div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="never" class="chart-card" v-loading="loading">
              <div class="card-title">支付方式占比</div>
              <div ref="paymentRef" class="chart"></div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="12" class="row-gap">
          <el-col :span="12">
            <el-card shadow="never" v-loading="loading">
              <div class="card-title">占用率（Occupancy）</div>
              <div class="occupancy-wrap">
                <div ref="occupancyRef" class="gauge"></div>
                <div class="occ-metrics">
                  <div class="occ-item"><div class="occ-label">有效桌位</div><div class="occ-value">{{ data?.occupancy.totalTables || 0 }}</div></div>
                  <div class="occ-item"><div class="occ-label">OPEN 訪次</div><div class="occ-value">{{ data?.occupancy.openVisits || 0 }}</div></div>
                  <div class="occ-item"><div class="occ-label">在席人數</div><div class="occ-value">{{ data?.occupancy.seatedGuests || 0 }}</div></div>
                </div>
              </div>
              <div class="card-title mt12">分店占用率 Top / Bottom</div>
              <el-row :gutter="8">
                <el-col :span="12">
                  <el-table :data="data?.topBranches || []" border size="small" height="200">
                    <el-table-column prop="branchName" label="分店" />
                    <el-table-column prop="openVisits" label="OPEN" width="70" />
                    <el-table-column label="占用率" width="100">
                      <template #default="{ row }">{{ pct(row.occupancyRate) }}</template>
                    </el-table-column>
                  </el-table>
                </el-col>
                <el-col :span="12">
                  <el-table :data="data?.bottomBranches || []" border size="small" height="200">
                    <el-table-column prop="branchName" label="分店" />
                    <el-table-column prop="openVisits" label="OPEN" width="70" />
                    <el-table-column label="占用率" width="100">
                      <template #default="{ row }">{{ pct(row.occupancyRate) }}</template>
                    </el-table-column>
                  </el-table>
                </el-col>
              </el-row>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="never" v-loading="loading">
              <div class="card-title">配額剩餘監控（Remaining Quota ≤ 5）</div>
              <el-table :data="data?.quotaLow || []" border height="380" size="small">
                <el-table-column prop="branchName" label="分店" />
                <el-table-column prop="itemName" label="品項" />
                <el-table-column prop="dailyQuota" label="配額" width="80" />
                <el-table-column prop="usedQty" label="已用" width="80" />
                <el-table-column label="剩餘" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.remaining <= 3 ? 'danger' : 'warning'" size="small">{{ row.remaining }}</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </div>`,
  };

  // ===== Restaurant Branch Mgmt =====
  const RestaurantBranchMgmt = {
    setup() {
      const list = ref([]);
      const loading = ref(false);
      const dialogVisible = ref(false);
      const form = reactive({ name: '', branchCode: '', address: '', phone: '', managerName: '' });
      const reload = async () => {
        loading.value = true;
        try { list.value = await api.queryBranches(); } finally { loading.value = false; }
      };
      const openCreate = () => {
        Object.assign(form, { name: '', branchCode: '', address: '', phone: '', managerName: '' });
        dialogVisible.value = true;
      };
      const submit = async () => {
        if (!form.name || !form.branchCode || !form.address) return ElMessage.warning('名稱 / 代碼 / 地址為必填');
        await api.createBranch({ ...form });
        dialogVisible.value = false;
        ElMessage.success('已新增分店 (prototype 內存)');
        reload();
      };
      onMounted(reload);
      return { list, loading, dialogVisible, form, openCreate, submit };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>分店管理</h2>
          <el-button type="primary" @click="openCreate">新增分店</el-button>
        </div>
        <el-table :data="list" border v-loading="loading">
          <el-table-column prop="branchCode" label="代碼" width="120" />
          <el-table-column prop="name" label="分店名稱" />
          <el-table-column prop="address" label="地址" min-width="240" />
          <el-table-column prop="phone" label="電話" width="160" />
          <el-table-column prop="managerName" label="負責人" width="120" />
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '營運中' : '已停業' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>

        <el-dialog v-model="dialogVisible" title="新增分店" width="560px">
          <el-form label-width="100px">
            <el-form-item label="分店名稱"><el-input v-model="form.name" placeholder="例：台北信義店" /></el-form-item>
            <el-form-item label="分店代碼"><el-input v-model="form.branchCode" placeholder="例：TPE-XY" /></el-form-item>
            <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
            <el-form-item label="電話"><el-input v-model="form.phone" /></el-form-item>
            <el-form-item label="負責人"><el-input v-model="form.managerName" /></el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submit">送出</el-button>
          </template>
        </el-dialog>
      </div>`,
  };

  // ===== Branch Dashboard =====
  const BranchDashboard = {
    setup() {
      const data = ref(null);
      const loading = ref(false);
      const hourlyRef = ref(null);
      const paymentRef = ref(null);
      const occupancyRef = ref(null);
      const reload = async () => {
        loading.value = true;
        try { data.value = await api.findBranchToday(); } finally { loading.value = false; }
      };
      const kpiCards = computed(() => {
        const k = data.value?.kpi;
        if (!k) return [];
        return [
          { label: '訂單數', value: k.orderCount },
          { label: '已付款', value: k.paidOrderCount },
          { label: 'GMV', value: moneyFmt(k.gmv) },
          { label: '客單價', value: moneyFmt(k.avgTicket) },
          { label: '取消率', value: k.cancelRate.toFixed(2) + '%' },
          { label: '退款率', value: k.refundRate.toFixed(2) + '%' },
          { label: '未付款', value: k.unpaidOrders },
          { label: 'TTFP 中位', value: Math.round(k.ttfpMedianSec) + ' 秒' },
        ];
      });
      useEcharts(hourlyRef, () => {
        const h = data.value?.hourly || [];
        return {
          tooltip: { trigger: 'axis' },
          legend: { data: ['Orders', 'GMV'] },
          grid: { left: 30, right: 50, top: 40, bottom: 30, containLabel: true },
          xAxis: { type: 'category', data: h.map(p => p.hour) },
          yAxis: [
            { type: 'value', name: 'Orders', position: 'left' },
            { type: 'value', name: 'GMV', position: 'right' },
          ],
          series: [
            { name: 'Orders', type: 'bar', data: h.map(p => p.orders) },
            { name: 'GMV', type: 'line', smooth: true, yAxisIndex: 1, data: h.map(p => p.gmv) },
          ],
        };
      });
      useEcharts(paymentRef, () => {
        const p = data.value?.payment || [];
        return {
          tooltip: { trigger: 'item' },
          legend: { bottom: 0 },
          series: [{
            type: 'pie',
            radius: ['45%', '70%'],
            label: { formatter: '{b}\n{d}%' },
            data: p.map(x => ({ name: x.name, value: x.value, itemStyle: { color: x.color } })),
          }],
        };
      });
      useEcharts(occupancyRef, () => {
        const o = data.value?.occupancy;
        return {
          series: [{
            type: 'gauge',
            min: 0, max: 100,
            progress: { show: true, width: 18 },
            axisLine: { lineStyle: { width: 18 } },
            pointer: { width: 5 },
            detail: { formatter: '{value}%', fontSize: 22, offsetCenter: [0, '70%'] },
            data: [{ value: o ? +o.occupancyRate.toFixed(2) : 0, name: '占用率' }],
          }],
        };
      });
      onMounted(reload);
      return { data, loading, kpiCards, hourlyRef, paymentRef, occupancyRef, reload };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <div>
            <h2>分店今日看板</h2>
            <div class="page-sub" v-if="data">
              <el-tag type="info" size="small">分店：{{ data.branchName }}</el-tag>
              <el-tag type="success" size="small">營業日：{{ data.bizDate }}</el-tag>
            </div>
          </div>
          <el-button :loading="loading" @click="reload" plain>重新整理</el-button>
        </div>

        <el-row :gutter="12" class="kpi-row" v-loading="loading">
          <el-col v-for="(k, i) in kpiCards" :key="i" :span="3">
            <el-card shadow="never" class="kpi-card">
              <div class="kpi-title">{{ k.label }}</div>
              <div class="kpi-value">{{ k.value }}</div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="12" class="row-gap">
          <el-col :span="16">
            <el-card shadow="never" class="chart-card" v-loading="loading">
              <div class="card-title">小時趨勢（Orders vs GMV）</div>
              <div ref="hourlyRef" class="chart"></div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="never" class="chart-card" v-loading="loading">
              <div class="card-title">支付方式占比</div>
              <div ref="paymentRef" class="chart"></div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="12" class="row-gap">
          <el-col :span="12">
            <el-card shadow="never" v-loading="loading">
              <div class="card-title">到店 / 桌位占用</div>
              <div class="occupancy-wrap">
                <div ref="occupancyRef" class="gauge"></div>
                <div class="occ-metrics">
                  <div class="occ-item"><div class="occ-label">有效桌位</div><div class="occ-value">{{ data?.occupancy.totalTables || 0 }}</div></div>
                  <div class="occ-item"><div class="occ-label">OPEN 訪次</div><div class="occ-value">{{ data?.occupancy.openVisits || 0 }}</div></div>
                  <div class="occ-item"><div class="occ-label">在席人數</div><div class="occ-value">{{ data?.occupancy.seatedGuests || 0 }}</div></div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="never" v-loading="loading">
              <div class="card-title">配額剩餘監控</div>
              <el-table :data="data?.items || []" border height="320" size="small">
                <el-table-column prop="itemName" label="品項" />
                <el-table-column prop="dailyQuota" label="配額" width="80" />
                <el-table-column prop="usedQty" label="已用" width="80" />
                <el-table-column label="剩餘" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.remaining <= 5 ? 'danger' : 'warning'" size="small">{{ row.remaining }}</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </div>`,
  };

  // ===== Branch Menu Mgmt =====
  const BranchMenuMgmt = {
    setup() {
      const list = ref([]);
      const loading = ref(false);
      const reload = async () => {
        loading.value = true;
        try { list.value = await api.queryMenus(); } finally { loading.value = false; }
      };
      const toggleActive = async (row) => {
        await api.toggleMenuActive(row.id);
        ElMessage.success(`已${row.isActive === 1 ? '停用' : '啟用'}「${row.name}」`);
        reload();
      };
      const remove = async (row) => {
        try {
          await ElMessageBox.confirm(`確定刪除「${row.name}」？`, '確認', { type: 'warning' });
          ElMessage.success('已刪除 (prototype 中無實際刪除動作)');
        } catch (_) { /* canceled */ }
      };
      onMounted(reload);
      return { list, loading, toggleActive, remove };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>菜單管理</h2>
          <el-button type="primary" disabled>新增菜單</el-button>
        </div>
        <el-table :data="list" border v-loading="loading">
          <el-table-column label="菜單名稱" min-width="240">
            <template #default="{ row }">
              <div class="name">{{ row.name }}</div>
              <div class="sub">#{{ row.id }}</div>
            </template>
          </el-table-column>
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag :type="row.isActive === 1 ? 'success' : 'danger'" size="small">
                {{ row.isActive === 1 ? '啟用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="versionCount" label="版本數" width="100" />
          <el-table-column prop="updatedAt" label="更新時間" width="180" />
          <el-table-column label="操作" width="320">
            <template #default="{ row }">
              <el-button size="small" disabled>管理版本</el-button>
              <el-button size="small" type="warning" plain @click="toggleActive(row)">
                {{ row.isActive === 1 ? '停用' : '啟用' }}
              </el-button>
              <el-button size="small" type="danger" plain @click="remove(row)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>`,
  };

  // ===== Branch Item Mgmt =====
  const BranchItemMgmt = {
    setup() {
      const list = ref([]);
      const categories = ref([]);
      const loading = ref(false);
      const query = reactive({ keyword: '', categoryId: '', activeOnly: '' });
      const filtered = computed(() => {
        return list.value.filter(it => {
          if (query.keyword && !it.name.includes(query.keyword)) return false;
          if (query.categoryId && it.categoryId !== query.categoryId) return false;
          if (query.activeOnly === true && it.isActive !== 1) return false;
          if (query.activeOnly === false && it.isActive !== 0) return false;
          return true;
        });
      });
      const reload = async () => {
        loading.value = true;
        try {
          const [items, cats] = await Promise.all([api.queryItems(), api.queryCategories()]);
          list.value = items;
          categories.value = cats;
        } finally { loading.value = false; }
      };
      const toggle = async (row) => {
        await api.toggleItemActive(row.id);
        ElMessage.success(`已${row.isActive === 1 ? '停用' : '啟用'}「${row.name}」`);
        reload();
      };
      const reset = () => { query.keyword = ''; query.categoryId = ''; query.activeOnly = ''; };
      onMounted(reload);
      return { list, categories, loading, query, filtered, reload, toggle, reset, moneyFmt };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>單品與類別管理</h2>
          <div>
            <el-button type="primary" disabled>新增單品</el-button>
            <el-button type="primary" disabled>管理類別</el-button>
          </div>
        </div>
        <div class="filters">
          <el-input v-model="query.keyword" placeholder="搜尋 單品名稱" clearable style="width:240px" @keyup.enter="reload" />
          <el-select v-model="query.categoryId" placeholder="全部類別" clearable style="width:200px">
            <el-option label="全部類別" value="" />
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
          <el-select v-model="query.activeOnly" placeholder="啟用狀態" clearable style="width:160px">
            <el-option label="全部" value="" />
            <el-option label="只看啟用" :value="true" />
            <el-option label="只看停用" :value="false" />
          </el-select>
          <el-button @click="reset">重置</el-button>
          <el-button type="primary" @click="reload">查詢</el-button>
        </div>
        <el-table :data="filtered" border v-loading="loading">
          <el-table-column label="照片" width="100">
            <template #default="{ row }"><img :src="row.imageUrl" class="thumb" /></template>
          </el-table-column>
          <el-table-column label="商品名稱" min-width="160">
            <template #default="{ row }">
              <div class="name">{{ row.name }}</div>
              <div class="sub">#{{ row.id }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="categoryName" label="類別" width="160" />
          <el-table-column label="基礎售價" width="140">
            <template #default="{ row }">{{ moneyFmt(row.basePrice) }}</template>
          </el-table-column>
          <el-table-column label="每日配額" width="100">
            <template #default="{ row }">{{ row.usedQty }} / {{ row.dailyQuota }}</template>
          </el-table-column>
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag :type="row.isActive === 1 ? 'success' : 'danger'" size="small">
                {{ row.isActive === 1 ? '啟用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="updatedAt" label="更新時間" width="160" />
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button size="small" disabled>編輯</el-button>
              <el-button size="small" type="warning" plain @click="toggle(row)">
                {{ row.isActive === 1 ? '停用' : '啟用' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>`,
  };

  // ===== Branch Seat Mgmt =====
  const BranchSeatMgmt = {
    setup() {
      const list = ref([]);
      const loading = ref(false);
      const reload = async () => {
        loading.value = true;
        try { list.value = await api.querySeats(); } finally { loading.value = false; }
      };
      const toggleStatus = async (row) => {
        await api.toggleSeatStatus(row.id);
        ElMessage.success(`桌號 ${row.tableNo} 已切換為 ${row.status === 'OPEN' ? 'CLOSED' : 'OPEN'}`);
        reload();
      };
      onMounted(reload);
      return { list, loading, toggleStatus };
    },
    template: `
      <div class="page">
        <div class="page-header">
          <h2>座位 / QR Code 管理</h2>
          <el-button type="primary" disabled>新增桌位</el-button>
        </div>
        <el-table :data="list" border v-loading="loading">
          <el-table-column prop="tableNo" label="桌號" width="120" />
          <el-table-column prop="capacity" label="可容納人數" width="120" />
          <el-table-column label="狀態" width="120">
            <template #default="{ row }">
              <el-tag :type="row.status === 'OPEN' ? 'success' : 'info'" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="qrCodeUrl" label="QR Code URL" min-width="320" />
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button size="small" type="warning" plain @click="toggleStatus(row)">
                切換 {{ row.status === 'OPEN' ? 'CLOSED' : 'OPEN' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>`,
  };

  // ===== Router =====
  const router = createRouter({
    history: createWebHashHistory(),
    routes: [
      { path: '/login', component: Login },
      {
        path: '/platform', component: MainLayout,
        children: [
          { path: '', redirect: '/platform/dashboard' },
          { path: 'dashboard', component: PlatformDashboard },
          { path: 'restaurant', component: PlatformRestaurantMgmt },
          { path: 'role', component: PlatformRoleMgmt },
          { path: 'permission', component: PlatformPermissionMgmt },
          { path: 'function', component: PlatformFunctionMgmt },
        ],
      },
      {
        path: '/restaurant', component: MainLayout,
        children: [
          { path: '', redirect: '/restaurant/dashboard' },
          { path: 'dashboard', component: RestaurantDashboard },
          { path: 'branch', component: RestaurantBranchMgmt },
        ],
      },
      {
        path: '/branch', component: MainLayout,
        children: [
          { path: '', redirect: '/branch/dashboard' },
          { path: 'dashboard', component: BranchDashboard },
          { path: 'menu', component: BranchMenuMgmt },
          { path: 'item', component: BranchItemMgmt },
          { path: 'seat', component: BranchSeatMgmt },
        ],
      },
      { path: '/', redirect: '/login' },
      { path: '/:pathMatch(.*)*', component: NotFound },
    ],
  });

  router.beforeEach((to) => {
    if (to.path === '/login') return true;
    if (!isLoggedIn()) return '/login';
    return true;
  });

  // ===== Bootstrap =====
  const app = createApp({ template: '<router-view />' });
  app.use(router);
  app.use(ElementPlus);
  for (const [k, v] of Object.entries(ElementPlusIconsVue)) {
    app.component(k, v);
  }
  app.mount('#app');
})();
