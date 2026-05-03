/* Hardcoded demo data for Casha POS Admin Portal prototype.
   No real backend involved — every "API" returns from this file. */
window.MockData = (function () {
  // ===== Helpers =====
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const daysAgoStr = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // ===== Roles & menus (mirrors the actual three-scope RBAC) =====
  const ROLE_PROFILES = {
    PLATFORM: {
      name: '平台管理員 / Platform Admin',
      account: 'platform.admin',
      roles: 'PLATFORM_ADMIN',
      defaultPath: '/platform/dashboard',
      menus: [
        {
          id: 'p-mgmt',
          name: '平台管理',
          children: [
            { id: 'p-rest', name: '餐廳管理', routePath: '/platform/restaurant' },
            { id: 'p-role', name: '角色管理', routePath: '/platform/role' },
            { id: 'p-perm', name: '權限管理', routePath: '/platform/permission' },
            { id: 'p-func', name: '功能選單', routePath: '/platform/function' },
          ],
        },
      ],
    },
    RESTAURANT: {
      name: '餐廳管理員 / Restaurant Admin',
      account: 'rest.admin',
      roles: 'RESTAURANT_ADMIN',
      defaultPath: '/restaurant/dashboard',
      menus: [
        {
          id: 'r-mgmt',
          name: '餐廳營運',
          children: [
            { id: 'r-branch', name: '分店管理', routePath: '/restaurant/branch' },
          ],
        },
      ],
    },
    BRANCH: {
      name: '分店管理員 / Branch Admin',
      account: 'branch.admin',
      roles: 'BRANCH_ADMIN',
      defaultPath: '/branch/dashboard',
      menus: [
        {
          id: 'b-mgmt',
          name: '分店營運',
          children: [
            { id: 'b-menu', name: '菜單管理', routePath: '/branch/menu' },
            { id: 'b-item', name: '單品與類別', routePath: '/branch/item' },
            { id: 'b-seat', name: '座位管理', routePath: '/branch/seat' },
          ],
        },
      ],
    },
  };

  // ===== Platform — Restaurants =====
  const RESTAURANTS = [
    { id: '901', name: '一風堂拉麵', code: 'IPPUDO', taxId: '12345678', isActive: 1, industryType: '日式拉麵', regionCode: 'TW' },
    { id: '902', name: '鼎泰豐', code: 'DTF', taxId: '23456789', isActive: 1, industryType: '中式餐廳', regionCode: 'TW' },
    { id: '903', name: '路易莎咖啡', code: 'LOUISA', taxId: '34567890', isActive: 1, industryType: '咖啡輕食', regionCode: 'TW' },
    { id: '904', name: '麻辣一村', code: 'MALA', taxId: '45678901', isActive: 1, industryType: '川菜火鍋', regionCode: 'TW' },
    { id: '905', name: '欣葉台菜', code: 'SHINYEH', taxId: '56789012', isActive: 0, industryType: '台菜', regionCode: 'TW' },
    { id: '906', name: '春水堂', code: 'CHUN', taxId: '67890123', isActive: 1, industryType: '茶飲', regionCode: 'TW' },
    { id: '907', name: '王品牛排', code: 'WANGSTEAK', taxId: '78901234', isActive: 1, industryType: '牛排', regionCode: 'TW' },
    { id: '908', name: '海底撈火鍋', code: 'HDL', taxId: '89012345', isActive: 1, industryType: '火鍋', regionCode: 'TW' },
    { id: '909', name: '麥味登', code: 'MWD', taxId: '90123456', isActive: 0, industryType: '早餐', regionCode: 'TW' },
    { id: '910', name: '85度C', code: 'C85', taxId: '01234567', isActive: 1, industryType: '咖啡烘焙', regionCode: 'TW' },
  ];

  // ===== Restaurant — Branches (for restaurant id 901) =====
  const BRANCHES = [
    { id: '10001', restaurantId: '901', name: '台北信義店', branchCode: 'TPE-XY', address: '台北市信義區市府路 45 號', phone: '02-2345-6789', managerName: '王大明', status: 1 },
    { id: '10002', restaurantId: '901', name: '台北東區店', branchCode: 'TPE-EAST', address: '台北市大安區忠孝東路 4 段 200 號', phone: '02-2778-1111', managerName: '林雅婷', status: 1 },
    { id: '10003', restaurantId: '901', name: '新北板橋店', branchCode: 'NTP-BC', address: '新北市板橋區縣民大道 88 號', phone: '02-2952-3344', managerName: '陳建宏', status: 1 },
    { id: '10004', restaurantId: '901', name: '桃園藝文店', branchCode: 'TYN-ART', address: '桃園市桃園區同德五街 25 號', phone: '03-3325-7788', managerName: '黃志強', status: 1 },
    { id: '10005', restaurantId: '901', name: '台中七期店', branchCode: 'TXG-7', address: '台中市西屯區市政路 408 號', phone: '04-2255-9988', managerName: '張美玲', status: 0 },
  ];

  // ===== Permissions, Roles, Function Menus (RBAC) =====
  const PERMISSIONS = [
    { id: 'P101', code: 'PLATFORM:RESTAURANT:CREATE', name: '建立餐廳', scope: 'PLATFORM' },
    { id: 'P102', code: 'PLATFORM:RESTAURANT:VIEW', name: '檢視餐廳', scope: 'PLATFORM' },
    { id: 'P103', code: 'PLATFORM:ROLE:MANAGE', name: '管理角色與權限', scope: 'PLATFORM' },
    { id: 'P104', code: 'PLATFORM:FUNCTION:MANAGE', name: '管理功能選單', scope: 'PLATFORM' },
    { id: 'P201', code: 'RESTAURANT:BRANCH:CREATE', name: '建立分店', scope: 'RESTAURANT' },
    { id: 'P202', code: 'RESTAURANT:BRANCH:VIEW', name: '檢視分店', scope: 'RESTAURANT' },
    { id: 'P203', code: 'RESTAURANT:DASHBOARD:VIEW', name: '檢視餐廳儀表板', scope: 'RESTAURANT' },
    { id: 'P301', code: 'BRANCH:MENU:MANAGE', name: '管理菜單', scope: 'BRANCH' },
    { id: 'P302', code: 'BRANCH:ITEM:MANAGE', name: '管理單品與類別', scope: 'BRANCH' },
    { id: 'P303', code: 'BRANCH:SEAT:MANAGE', name: '管理座位與 QR Code', scope: 'BRANCH' },
    { id: 'P304', code: 'BRANCH:DASHBOARD:VIEW', name: '檢視分店儀表板', scope: 'BRANCH' },
  ];
  const ROLES = [
    { id: 'R1', code: 'PLATFORM_ADMIN', name: '平台管理員', scope: 'PLATFORM', isDefault: 1, boundPermissionIds: ['P101', 'P102', 'P103', 'P104'] },
    { id: 'R2', code: 'RESTAURANT_ADMIN', name: '餐廳管理員', scope: 'RESTAURANT', isDefault: 1, boundPermissionIds: ['P201', 'P202', 'P203'] },
    { id: 'R3', code: 'BRANCH_ADMIN', name: '分店管理員', scope: 'BRANCH', isDefault: 1, boundPermissionIds: ['P301', 'P302', 'P303', 'P304'] },
    { id: 'R4', code: 'BRANCH_STAFF', name: '分店員工', scope: 'BRANCH', isDefault: 0, boundPermissionIds: ['P304'] },
  ];
  const FUNCTION_MENUS = [
    {
      id: 'F1', name: '平台管理', type: 'MENU', visibleScope: 'PLATFORM', sortOrder: 1, permissionCode: null, isActive: 1,
      children: [
        { id: 'F11', name: '餐廳管理', type: 'PAGE', routePath: '/platform/restaurant', component: 'platform/RestaurantMgmt', permissionCode: 'PLATFORM:RESTAURANT:VIEW', isActive: 1 },
        { id: 'F12', name: '角色管理', type: 'PAGE', routePath: '/platform/role', component: 'platform/RoleMgmt', permissionCode: 'PLATFORM:ROLE:MANAGE', isActive: 1 },
        { id: 'F13', name: '權限管理', type: 'PAGE', routePath: '/platform/permission', component: 'platform/mgmt/PermissionMgmt', permissionCode: 'PLATFORM:ROLE:MANAGE', isActive: 1 },
      ],
    },
    {
      id: 'F2', name: '餐廳營運', type: 'MENU', visibleScope: 'RESTAURANT', sortOrder: 2, permissionCode: null, isActive: 1,
      children: [
        { id: 'F21', name: '分店管理', type: 'PAGE', routePath: '/restaurant/branch', component: 'restaurant/BranchMgmt', permissionCode: 'RESTAURANT:BRANCH:VIEW', isActive: 1 },
      ],
    },
    {
      id: 'F3', name: '分店營運', type: 'MENU', visibleScope: 'BRANCH', sortOrder: 3, permissionCode: null, isActive: 1,
      children: [
        { id: 'F31', name: '菜單管理', type: 'PAGE', routePath: '/branch/menu', component: 'branch/MenuMgmt', permissionCode: 'BRANCH:MENU:MANAGE', isActive: 1 },
        { id: 'F32', name: '單品與類別', type: 'PAGE', routePath: '/branch/item', component: 'branch/ItemMgmt', permissionCode: 'BRANCH:ITEM:MANAGE', isActive: 1 },
        { id: 'F33', name: '座位管理', type: 'PAGE', routePath: '/branch/seat', component: 'branch/SeatMgmt', permissionCode: 'BRANCH:SEAT:MANAGE', isActive: 1 },
      ],
    },
  ];

  // ===== Branch — Menus & Items =====
  const CATEGORIES = [
    { id: 'C1', name: '招牌拉麵', sortOrder: 1 },
    { id: 'C2', name: '配菜小品', sortOrder: 2 },
    { id: 'C3', name: '主食/丼飯', sortOrder: 3 },
    { id: 'C4', name: '飲料', sortOrder: 4 },
  ];
  const itemImg = (color) => `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="${color}"/><text x="30" y="35" font-size="28" text-anchor="middle" fill="white">🍜</text></svg>`
  )}`;
  const ITEMS = [
    { id: 'I101', name: '白丸豚骨拉麵', categoryId: 'C1', categoryName: '招牌拉麵', basePrice: 290, dailyQuota: 80, usedQty: 73, isActive: 1, imageUrl: itemImg('#d35400'), updatedAt: '2026-05-03 09:12' },
    { id: 'I102', name: '赤丸辣味豚骨', categoryId: 'C1', categoryName: '招牌拉麵', basePrice: 320, dailyQuota: 60, usedQty: 58, isActive: 1, imageUrl: itemImg('#c0392b'), updatedAt: '2026-05-03 09:12' },
    { id: 'I103', name: '黑丸魚介豚骨', categoryId: 'C1', categoryName: '招牌拉麵', basePrice: 320, dailyQuota: 50, usedQty: 12, isActive: 1, imageUrl: itemImg('#2c3e50'), updatedAt: '2026-05-03 09:12' },
    { id: 'I201', name: '叉燒拼盤', categoryId: 'C2', categoryName: '配菜小品', basePrice: 180, dailyQuota: 40, usedQty: 35, isActive: 1, imageUrl: itemImg('#a04000'), updatedAt: '2026-05-02 18:30' },
    { id: 'I202', name: '溫泉蛋', categoryId: 'C2', categoryName: '配菜小品', basePrice: 35, dailyQuota: 100, usedQty: 64, isActive: 1, imageUrl: itemImg('#f39c12'), updatedAt: '2026-05-02 18:30' },
    { id: 'I203', name: '日式餃子(6入)', categoryId: 'C2', categoryName: '配菜小品', basePrice: 120, dailyQuota: 50, usedQty: 47, isActive: 1, imageUrl: itemImg('#7f8c8d'), updatedAt: '2026-05-02 18:30' },
    { id: 'I204', name: '海帶絲', categoryId: 'C2', categoryName: '配菜小品', basePrice: 60, dailyQuota: 80, usedQty: 22, isActive: 0, imageUrl: itemImg('#16a085'), updatedAt: '2026-05-01 11:00' },
    { id: 'I301', name: '叉燒丼飯', categoryId: 'C3', categoryName: '主食/丼飯', basePrice: 240, dailyQuota: 30, usedQty: 28, isActive: 1, imageUrl: itemImg('#7e5109'), updatedAt: '2026-05-03 09:12' },
    { id: 'I302', name: '炒飯', categoryId: 'C3', categoryName: '主食/丼飯', basePrice: 180, dailyQuota: 50, usedQty: 31, isActive: 1, imageUrl: itemImg('#b9770e'), updatedAt: '2026-05-03 09:12' },
    { id: 'I401', name: '可樂', categoryId: 'C4', categoryName: '飲料', basePrice: 40, dailyQuota: 200, usedQty: 95, isActive: 1, imageUrl: itemImg('#1f618d'), updatedAt: '2026-05-03 09:12' },
    { id: 'I402', name: '麒麟啤酒', categoryId: 'C4', categoryName: '飲料', basePrice: 120, dailyQuota: 80, usedQty: 22, isActive: 1, imageUrl: itemImg('#196f3d'), updatedAt: '2026-05-03 09:12' },
    { id: 'I403', name: '冰烏龍茶', categoryId: 'C4', categoryName: '飲料', basePrice: 50, dailyQuota: 120, usedQty: 38, isActive: 1, imageUrl: itemImg('#27ae60'), updatedAt: '2026-05-03 09:12' },
  ];
  const MENUS = [
    { id: 'M1', name: '台北信義店 · 全日菜單', isActive: 1, versionCount: 3, updatedAt: '2026-05-03 09:12' },
    { id: 'M2', name: '台北信義店 · 午餐特選', isActive: 1, versionCount: 1, updatedAt: '2026-04-28 14:21' },
    { id: 'M3', name: '台北信義店 · 試營運舊版', isActive: 0, versionCount: 5, updatedAt: '2026-03-15 10:00' },
  ];
  const SEATS = [
    { id: 'S1', tableNo: 'A01', capacity: 2, status: 'OPEN', qrCodeUrl: 'qr://branch=10001&table=A01' },
    { id: 'S2', tableNo: 'A02', capacity: 2, status: 'OPEN', qrCodeUrl: 'qr://branch=10001&table=A02' },
    { id: 'S3', tableNo: 'B01', capacity: 4, status: 'CLOSED', qrCodeUrl: 'qr://branch=10001&table=B01' },
    { id: 'S4', tableNo: 'B02', capacity: 4, status: 'OPEN', qrCodeUrl: 'qr://branch=10001&table=B02' },
    { id: 'S5', tableNo: 'C01', capacity: 6, status: 'OPEN', qrCodeUrl: 'qr://branch=10001&table=C01' },
    { id: 'S6', tableNo: 'D01', capacity: 8, status: 'CLOSED', qrCodeUrl: 'qr://branch=10001&table=D01' },
  ];

  // ===== Platform Health (14-day trend + KPIs) =====
  const PLATFORM_HEALTH = (() => {
    const trends = [];
    for (let i = 13; i >= 0; i--) {
      const date = daysAgoStr(i);
      const noise = (Math.sin(i * 0.7) + 1) * 0.5; // 0..1
      trends.push({
        date,
        successRate: +(91 + noise * 6).toFixed(2),
        refundRate: +(1.5 + noise * 0.8).toFixed(2),
        cancelRate: +(3 + noise * 1.5).toFixed(2),
      });
    }
    return {
      platformName: 'Casha Platform',
      kpi: {
        successRate: 94.21,
        refundRate: 1.83,
        cancelRate: 3.41,
        unpaidOrders: 47,
        unpaidAgingP50Min: 4,
        unpaidAgingP90Min: 11,
        unpaidAgingMaxMin: 23,
        ttfpMedianSec: 38,
      },
      trends,
      unpaidAgingTop: [
        { agingMinutes: 23, orderId: 'O77104', restaurantId: '903', branchId: '20211', paymentMethod: 'LINE_PAY', createdAt: '2026-05-04 10:42' },
        { agingMinutes: 17, orderId: 'O77105', restaurantId: '901', branchId: '10003', paymentMethod: 'CREDIT_CARD', createdAt: '2026-05-04 10:48' },
        { agingMinutes: 14, orderId: 'O77110', restaurantId: '907', branchId: '30912', paymentMethod: 'JKO_PAY', createdAt: '2026-05-04 10:51' },
        { agingMinutes: 12, orderId: 'O77111', restaurantId: '901', branchId: '10001', paymentMethod: 'CREDIT_CARD', createdAt: '2026-05-04 10:53' },
        { agingMinutes: 9, orderId: 'O77118', restaurantId: '902', branchId: '20502', paymentMethod: 'CASH', createdAt: '2026-05-04 10:56' },
      ],
      gaps: [
        { type: 'NO_ACTIVE_MENU', name: '欣葉台菜 · 高雄店', restaurantId: '905', branchId: '50012', updatedAt: '2026-05-01 18:22' },
        { type: 'NO_SEAT', name: '麥味登 · 中壢店', restaurantId: '909', branchId: '50301', updatedAt: '2026-05-02 09:10' },
        { type: 'NO_QR_CODE', name: '海底撈 · 新莊店', restaurantId: '908', branchId: '50445', updatedAt: '2026-05-03 14:40' },
        { type: 'NO_BRANCH', name: '麥味登 (餐廳)', restaurantId: '909', branchId: null, updatedAt: '2026-05-03 09:00' },
      ],
    };
  })();

  // ===== Restaurant / Branch today =====
  const HOUR_LABELS = ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21'];
  const RESTAURANT_TODAY = {
    bizDate: todayStr(),
    restaurantName: '一風堂拉麵',
    kpi: {
      orderCount: 412,
      paidOrderCount: 388,
      gmv: 198450,
      avgTicket: 511,
      cancelRate: 3.2,
      refundRate: 1.1,
      unpaidOrders: 14,
      ttfpMedianSec: 42,
    },
    hourly: HOUR_LABELS.map((h, i) => ({
      hour: `${h}:00`,
      orders: [12, 28, 65, 51, 22, 18, 22, 30, 56, 48, 38, 22][i],
      gmv: [4200, 12200, 32100, 25400, 9800, 8200, 9600, 14400, 28100, 24500, 18800, 11150][i],
    })),
    payment: [
      { name: '信用卡', value: 156, color: '#4f81bd' },
      { name: 'LINE PAY', value: 112, color: '#9bbb59' },
      { name: '街口支付', value: 68, color: '#f79646' },
      { name: '現金', value: 52, color: '#8064a2' },
    ],
    occupancy: { totalTables: 38, openVisits: 27, seatedGuests: 96, occupancyRate: 71.05 },
    topBranches: [
      { branchName: '台北信義店', openVisits: 12, totalTables: 14, occupancyRate: 85.71 },
      { branchName: '台北東區店', openVisits: 9, totalTables: 12, occupancyRate: 75.0 },
      { branchName: '新北板橋店', openVisits: 6, totalTables: 12, occupancyRate: 50.0 },
    ],
    bottomBranches: [
      { branchName: '桃園藝文店', openVisits: 3, totalTables: 10, occupancyRate: 30.0 },
      { branchName: '台中七期店', openVisits: 0, totalTables: 8, occupancyRate: 0.0 },
    ],
    quotaLow: [
      { branchName: '台北信義店', itemName: '赤丸辣味豚骨', dailyQuota: 60, usedQty: 58, remaining: 2 },
      { branchName: '台北東區店', itemName: '白丸豚骨拉麵', dailyQuota: 70, usedQty: 67, remaining: 3 },
      { branchName: '台北信義店', itemName: '叉燒丼飯', dailyQuota: 30, usedQty: 28, remaining: 2 },
      { branchName: '新北板橋店', itemName: '日式餃子(6入)', dailyQuota: 50, usedQty: 47, remaining: 3 },
    ],
  };
  const BRANCH_TODAY = {
    bizDate: todayStr(),
    branchName: '一風堂拉麵 · 台北信義店',
    kpi: {
      orderCount: 124,
      paidOrderCount: 117,
      gmv: 58910,
      avgTicket: 503,
      cancelRate: 2.4,
      refundRate: 0.8,
      unpaidOrders: 5,
      ttfpMedianSec: 36,
    },
    hourly: HOUR_LABELS.map((h, i) => ({
      hour: `${h}:00`,
      orders: [4, 8, 22, 18, 6, 5, 6, 9, 18, 14, 10, 4][i],
      gmv: [1400, 3800, 11200, 8800, 2900, 2400, 2900, 4400, 8900, 7100, 4800, 1850][i],
    })),
    payment: [
      { name: '信用卡', value: 48, color: '#4f81bd' },
      { name: 'LINE PAY', value: 34, color: '#9bbb59' },
      { name: '街口支付', value: 21, color: '#f79646' },
      { name: '現金', value: 14, color: '#8064a2' },
    ],
    occupancy: { totalTables: 14, openVisits: 12, seatedGuests: 36, occupancyRate: 85.71 },
    items: ITEMS.map(i => ({
      itemName: i.name,
      dailyQuota: i.dailyQuota,
      usedQty: i.usedQty,
      remaining: Math.max(0, i.dailyQuota - i.usedQty),
    })).sort((a, b) => a.remaining - b.remaining).slice(0, 8),
  };

  // ===== "API" with simulated 200-400ms latency =====
  const delay = (ms) => new Promise(r => setTimeout(r, ms));
  const sim = (data, ms = 250) => delay(ms).then(() => JSON.parse(JSON.stringify(data)));

  return {
    todayStr, daysAgoStr,
    ROLE_PROFILES,
    api: {
      login: (account) => {
        const profile = Object.values(ROLE_PROFILES).find(p => p.account === account);
        return delay(300).then(() => {
          if (!profile) throw new Error('帳號或密碼錯誤');
          return JSON.parse(JSON.stringify(profile));
        });
      },
      queryRestaurants: () => sim(RESTAURANTS),
      createRestaurant: (rq) => {
        RESTAURANTS.unshift({
          id: String(900 + RESTAURANTS.length + 1),
          name: rq.name,
          code: rq.code,
          taxId: rq.taxId || '',
          isActive: 1,
          industryType: rq.industryType || '其他',
          regionCode: 'TW',
        });
        return sim({ ok: true });
      },
      queryBranches: () => sim(BRANCHES),
      createBranch: (rq) => {
        BRANCHES.unshift({
          id: String(10000 + BRANCHES.length + 1),
          restaurantId: '901',
          name: rq.name,
          branchCode: rq.branchCode,
          address: rq.address,
          phone: rq.phone || '',
          managerName: rq.managerName || '',
          status: 1,
        });
        return sim({ ok: true });
      },
      queryPermissions: () => sim(PERMISSIONS),
      queryRoles: () => sim(ROLES),
      bindPermission: (roleId, permissionId) => {
        const role = ROLES.find(r => r.id === roleId);
        if (role && !role.boundPermissionIds.includes(permissionId)) role.boundPermissionIds.push(permissionId);
        return sim({ ok: true });
      },
      unbindPermission: (roleId, permissionId) => {
        const role = ROLES.find(r => r.id === roleId);
        if (role) role.boundPermissionIds = role.boundPermissionIds.filter(id => id !== permissionId);
        return sim({ ok: true });
      },
      queryFunctionMenus: () => sim(FUNCTION_MENUS),
      queryMenus: () => sim(MENUS),
      toggleMenuActive: (id) => {
        const m = MENUS.find(x => x.id === id);
        if (m) m.isActive = m.isActive === 1 ? 0 : 1;
        return sim({ ok: true });
      },
      queryItems: () => sim(ITEMS),
      queryCategories: () => sim(CATEGORIES),
      toggleItemActive: (id) => {
        const it = ITEMS.find(x => x.id === id);
        if (it) it.isActive = it.isActive === 1 ? 0 : 1;
        return sim({ ok: true });
      },
      querySeats: () => sim(SEATS),
      toggleSeatStatus: (id) => {
        const s = SEATS.find(x => x.id === id);
        if (s) s.status = s.status === 'OPEN' ? 'CLOSED' : 'OPEN';
        return sim({ ok: true });
      },
      findPlatformHealth: () => sim(PLATFORM_HEALTH, 350),
      findRestaurantToday: () => sim(RESTAURANT_TODAY, 350),
      findBranchToday: () => sim(BRANCH_TODAY, 350),
    },
  };
})();
