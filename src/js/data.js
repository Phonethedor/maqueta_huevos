/* Catalog and Santiago de Chile dispatch data */

export const FREE_SHIPPING_THRESHOLD = 25000;

export const CATEGORIES = Object.freeze([
    { id: "todos", label: "Todos" },
    { id: "gallina-feliz", label: "Gallina Feliz" },
    { id: "campo", label: "Campo y Color" },
    { id: "especiales", label: "Especiales" },
    { id: "packs", label: "Bandejas y Packs" }
]);

export const PRODUCTS = Object.freeze([
    {
        id: "gf-12",
        name: "Huevos Gallina Feliz - Caja 12 un.",
        category: "gallina-feliz",
        badge: "Más vendido",
        size: "Calibre Extra",
        units: 12,
        priceClp: 4490,
        shellColors: ["#d49a6a", "#c68352", "#e2b48b"],
        description: "Gallinas criadas en libre pastoreo en Pirque, yema intensa y cáscara firme."
    },
    {
        id: "gf-30",
        name: "Huevos Gallina Feliz - Bandeja 30 un.",
        category: "packs",
        badge: "Ahorro hogar",
        size: "Calibre Grande",
        units: 30,
        priceClp: 9890,
        shellColors: ["#d49a6a", "#b87444", "#e2b48b"],
        description: "Bandeja familiar de 30 unidades recolectadas el mismo día del despacho."
    },
    {
        id: "campo-blanco-12",
        name: "Huevos Blancos de Campo - Caja 12 un.",
        category: "campo",
        badge: "Recolección diaria",
        size: "Calibre Grande",
        units: 12,
        priceClp: 3990,
        shellColors: ["#f7f3eb", "#ede6d8", "#f7f3eb"],
        description: "Huevos blancos tradicionales de granjas asociadas en Isla de Maipo."
    },
    {
        id: "campo-blanco-30",
        name: "Huevos Blancos de Campo - Bandeja 30 un.",
        category: "packs",
        badge: "Formato familiar",
        size: "Calibre Grande",
        units: 30,
        priceClp: 8790,
        shellColors: ["#f7f3eb", "#ede6d8", "#f2ecdf"],
        description: "Bandeja de 30 unidades ideal para repostería, desayunos y preparaciones diarias."
    },
    {
        id: "azules-12",
        name: "Huevos Azules Mapuche - Caja 12 un.",
        category: "especiales",
        badge: "Edición limitada",
        size: "Calibre Mediano/Grande",
        units: 12,
        priceClp: 5990,
        shellColors: ["#a8c5c8", "#93b5b9", "#bed6d8"],
        description: "De gallina Araucana criada al aire libre, cáscara azul verdosa natural."
    },
    {
        id: "doble-yema-12",
        name: "Huevos Jumbo Doble Yema - Caja 12 un.",
        category: "especiales",
        badge: "Selección Jumbo",
        size: "Calibre Súper Extra",
        units: 12,
        priceClp: 5490,
        shellColors: ["#cf8e5a", "#dc9e6b", "#c27f4c"],
        description: "Selección especial de calibre superior revisada por ovoscopía."
    },
    {
        id: "codorniz-24",
        name: "Huevos de Codorniz - Estuche 24 un.",
        category: "especiales",
        badge: "Gourmet",
        size: "Formato 24 un.",
        units: 24,
        priceClp: 3690,
        shellColors: ["#e7dfd0", "#c9baa3", "#dfd5c3"],
        description: "Estuche protegido con 24 huevos frescos de codorniz para entradas y cóctel."
    },
    {
        id: "pack-60",
        name: "Pack Semanal Santiago - 60 un. Mixtos",
        category: "packs",
        badge: "Mejor precio/unidad",
        size: "2 bandejas de 30 un.",
        units: 60,
        priceClp: 17990,
        shellColors: ["#d49a6a", "#f7f3eb", "#a8c5c8"],
        description: "Incluye 30 huevos Gallina Feliz de color y 30 huevos blancos de campo."
    }
]);

export const SANTIAGO_COMUNAS = Object.freeze([
    { id: "providencia", name: "Providencia", feeClp: 2500, window: "Lunes a Sábado, 09:00 - 13:00" },
    { id: "nunoa", name: "Ñuñoa", feeClp: 2500, window: "Lunes a Sábado, 09:00 - 13:00" },
    { id: "santiago", name: "Santiago Centro", feeClp: 2500, window: "Lunes a Sábado, 09:00 - 14:00" },
    { id: "las-condes", name: "Las Condes", feeClp: 2900, window: "Lunes a Sábado, 09:00 - 14:00" },
    { id: "vitacura", name: "Vitacura", feeClp: 2900, window: "Lunes a Sábado, 09:00 - 14:00" },
    { id: "la-reina", name: "La Reina", feeClp: 2900, window: "Lunes a Sábado, 10:00 - 15:00" },
    { id: "macul", name: "Macul", feeClp: 2700, window: "Lunes a Sábado, 10:00 - 16:00" },
    { id: "san-miguel", name: "San Miguel", feeClp: 2700, window: "Lunes a Sábado, 10:00 - 16:00" },
    { id: "penalolen", name: "Peñalolén", feeClp: 3200, window: "Martes a Sábado, 14:00 - 19:00" },
    { id: "la-florida", name: "La Florida", feeClp: 3200, window: "Martes a Sábado, 14:00 - 19:00" },
    { id: "lo-barnechea", name: "Lo Barnechea", feeClp: 3500, window: "Martes a Sábado, 10:00 - 15:00" },
    { id: "maipu", name: "Maipú", feeClp: 3500, window: "Martes, Jueves y Sábado, 14:00 - 19:00" },
    { id: "puente-alto", name: "Puente Alto", feeClp: 3900, window: "Miércoles y Sábado, 14:00 - 19:00" }
]);
