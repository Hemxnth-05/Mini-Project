/**
 * ShopMart Delivery Tracking ID Management Module
 * Handles tracking ID generation, order persistence in localStorage,
 * and shipment checkpoint progression.
 */
(function (window) {
    'use strict';

    var STORAGE_KEY = 'shopmart_tracking_orders_v1';

    var STAGES = [
        {
            key: 'ORDER_PLACED',
            label: 'Order Placed',
            icon: 'fa-clipboard-check',
            description: 'Order confirmed and delivery tracking ID assigned.',
            location: 'ShopMart Order Hub'
        },
        {
            key: 'PACKED',
            label: 'Packed',
            icon: 'fa-box-open',
            description: 'Item inspected, securely packed, and labeled for dispatch.',
            location: 'Fulfillment Center, Jalandhar'
        },
        {
            key: 'IN_TRANSIT',
            label: 'In Transit',
            icon: 'fa-shipping-fast',
            description: 'Shipment departed origin hub via ShopMart Express.',
            location: 'Regional Logistics Hub'
        },
        {
            key: 'OUT_FOR_DELIVERY',
            label: 'Out for Delivery',
            icon: 'fa-truck',
            description: 'Package is with local delivery executive for final drop-off.',
            location: 'Local Delivery Station'
        },
        {
            key: 'DELIVERED',
            label: 'Delivered',
            icon: 'fa-check-circle',
            description: 'Package successfully delivered and signed by recipient.',
            location: 'Customer Address'
        }
    ];

    function formatDateTime(date) {
        var d = new Date(date);
        return d.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function addDaysFormatted(baseDate, days) {
        var d = new Date(baseDate);
        d.setDate(d.getDate() + days);
        return d.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: '2-digit'
        });
    }

    function buildSeedOrders() {
        var now = Date.now();
        var hour = 3600 * 1000;
        return {
            'SM-TRK-1001': {
                trackingId: 'SM-TRK-1001',
                customerName: 'Aarav Sharma',
                customerEmail: 'aarav.sharma@example.com',
                customerPhone: '+91-98765-43210',
                shippingAddress: 'Lovely Professional University, Phagwara, INDIA',
                shippingMethod: 'Delivery by courier - during the day free shipping',
                billingMethod: 'Visa',
                productName: "Macbook Pro MQ032 14.5' Intel Core i7 5550U 8GB DDR3",
                quantity: 1,
                total: '$1099',
                carrier: 'ShopMart Express',
                createdAt: formatDateTime(now - 36 * hour),
                estimatedDelivery: addDaysFormatted(now, 1),
                currentStage: 2,
                history: [
                    { stage: 0, timestamp: formatDateTime(now - 36 * hour), location: 'ShopMart Order Hub', note: 'Order confirmed & Tracking ID SM-TRK-1001 generated.' },
                    { stage: 1, timestamp: formatDateTime(now - 24 * hour), location: 'Fulfillment Center, Jalandhar', note: 'Package weighed, sealed, and handed to courier.' },
                    { stage: 2, timestamp: formatDateTime(now - 8 * hour), location: 'Ludhiana Transit Hub', note: 'In transit toward Phagwara delivery station.' }
                ]
            },
            'SM-TRK-1002': {
                trackingId: 'SM-TRK-1002',
                customerName: 'Priya Verma',
                customerEmail: 'priya.verma@example.com',
                customerPhone: '+91-98111-22334',
                shippingAddress: 'Connaught Place, New Delhi, INDIA',
                shippingMethod: 'Urgent Delivery - delivery in 1 hour free shipping',
                billingMethod: 'Mobile Banking',
                productName: 'Sony Smart TV - 2015',
                quantity: 1,
                total: '$700',
                carrier: 'ShopMart Priority Air',
                createdAt: formatDateTime(now - 18 * hour),
                estimatedDelivery: addDaysFormatted(now, 0),
                currentStage: 3,
                history: [
                    { stage: 0, timestamp: formatDateTime(now - 18 * hour), location: 'ShopMart Order Hub', note: 'Urgent order confirmed & Tracking ID SM-TRK-1002 generated.' },
                    { stage: 1, timestamp: formatDateTime(now - 14 * hour), location: 'Delhi Fulfillment Center', note: 'Priority packaging completed.' },
                    { stage: 2, timestamp: formatDateTime(now - 6 * hour), location: 'NCR Express Hub', note: 'Arrived at destination city hub.' },
                    { stage: 3, timestamp: formatDateTime(now - 1 * hour), location: 'New Delhi Local Station', note: 'Out for delivery with courier executive.' }
                ]
            },
            'SM-TRK-1003': {
                trackingId: 'SM-TRK-1003',
                customerName: 'Rohan Gupta',
                customerEmail: 'rohan.gupta@example.com',
                customerPhone: '+91-99000-11223',
                shippingAddress: 'Indiranagar, Bengaluru, INDIA',
                shippingMethod: 'Delivery by courier - during the day free shipping',
                billingMethod: 'In Cash',
                productName: 'Apple iPhone XR 64GB',
                quantity: 1,
                total: '$598',
                carrier: 'ShopMart Express',
                createdAt: formatDateTime(now - 96 * hour),
                estimatedDelivery: addDaysFormatted(now - 24 * hour, 0),
                currentStage: 4,
                history: [
                    { stage: 0, timestamp: formatDateTime(now - 96 * hour), location: 'ShopMart Order Hub', note: 'Order confirmed & Tracking ID SM-TRK-1003 generated.' },
                    { stage: 1, timestamp: formatDateTime(now - 80 * hour), location: 'Fulfillment Center, Mumbai', note: 'Packed and quality verified.' },
                    { stage: 2, timestamp: formatDateTime(now - 54 * hour), location: 'Bengaluru Gateway Hub', note: 'Shipment arrived in Bengaluru.' },
                    { stage: 3, timestamp: formatDateTime(now - 28 * hour), location: 'Indiranagar Delivery Station', note: 'Out for delivery.' },
                    { stage: 4, timestamp: formatDateTime(now - 24 * hour), location: 'Indiranagar, Bengaluru, INDIA', note: 'Delivered to customer.' }
                ]
            }
        };
    }

    function loadOrdersMap() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                var seeded = buildSeedOrders();
                saveOrdersMap(seeded);
                return seeded;
            }
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') {
                var fallback = buildSeedOrders();
                saveOrdersMap(fallback);
                return fallback;
            }
            return parsed;
        } catch (err) {
            return buildSeedOrders();
        }
    }

    function saveOrdersMap(map) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
        } catch (err) {
            // Ignore storage quota / restricted origin errors
        }
    }

    function generateTrackingId(existingMap) {
        var map = existingMap || loadOrdersMap();
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var candidate = '';
        var attempts = 0;
        do {
            var suffix = '';
            for (var i = 0; i < 6; i++) {
                suffix += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            candidate = 'SM-TRK-' + suffix;
            attempts++;
        } while (map[candidate] && attempts < 20);
        return candidate;
    }

    function estimateDelivery(shippingMethod) {
        var now = new Date();
        var method = (shippingMethod || '').toLowerCase();
        if (method.indexOf('urgent') !== -1 || method.indexOf('pickup') !== -1) {
            return addDaysFormatted(now, 0) + ' (Same Day)';
        }
        return addDaysFormatted(now, 3);
    }

    function createOrder(details) {
        var map = loadOrdersMap();
        var trackingId = generateTrackingId(map);
        var nowStr = formatDateTime(new Date());
        var shippingMethod = details.shippingMethod || 'Delivery by courier - during the day free shipping';

        var order = {
            trackingId: trackingId,
            customerName: details.customerName || 'Guest Customer',
            customerEmail: details.customerEmail || 'Not provided',
            customerPhone: details.customerPhone || 'Not provided',
            district: details.district || '',
            shippingAddress: details.shippingAddress || 'Address not specified',
            shippingMethod: shippingMethod,
            billingMethod: details.billingMethod || 'In Cash',
            productName: details.productName || "Macbook Pro MQ032 14.5' Intel Core i7 5550U 8GB DDR3",
            quantity: details.quantity || 1,
            total: details.total || '₹85,999',
            items: details.items || [],
            carrier: shippingMethod.toLowerCase().indexOf('urgent') !== -1 ? 'ShopMart Priority Air' : 'ShopMart Express',
            createdAt: nowStr,
            estimatedDelivery: estimateDelivery(shippingMethod),
            currentStage: 0,
            history: [
                {
                    stage: 0,
                    timestamp: nowStr,
                    location: 'ShopMart Order Hub',
                    note: 'Order confirmed & Tracking ID ' + trackingId + ' generated.'
                }
            ]
        };

        map[trackingId] = order;
        saveOrdersMap(map);
        return order;
    }

    function getOrder(trackingId) {
        if (!trackingId) {
            return null;
        }
        var normalized = String(trackingId).trim().toUpperCase();
        var map = loadOrdersMap();
        return map[normalized] || null;
    }

    function getAllOrders() {
        var map = loadOrdersMap();
        return Object.keys(map).map(function (key) {
            return map[key];
        }).reverse();
    }

    function advanceOrderStage(trackingId) {
        if (!trackingId) {
            return null;
        }
        var normalized = String(trackingId).trim().toUpperCase();
        var map = loadOrdersMap();
        var order = map[normalized];
        if (!order) {
            return null;
        }
        if (order.currentStage < STAGES.length - 1) {
            var nextStage = order.currentStage + 1;
            var meta = STAGES[nextStage];
            order.currentStage = nextStage;
            order.history.push({
                stage: nextStage,
                timestamp: formatDateTime(new Date()),
                location: nextStage === STAGES.length - 1 ? order.shippingAddress : meta.location,
                note: meta.description
            });
            map[normalized] = order;
            saveOrdersMap(map);
        }
        return order;
    }

    window.ShopMartTracking = {
        getStages: function () { return STAGES.slice(); },
        generateTrackingId: generateTrackingId,
        createOrder: createOrder,
        getOrder: getOrder,
        getAllOrders: getAllOrders,
        advanceOrderStage: advanceOrderStage
    };
})(window);
