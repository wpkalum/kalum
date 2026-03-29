const ICE_CREAM_DB_SEED = [
    // Elephant House (Ceylon Cold Stores) - 479 prefix
    { barcode: '479100010001', name: 'EH Vanilla 1L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 650, wholesalePrice: 680, retailPrice: 750, stock: 50, expiryDate: '2026-12-31', isDeleted: false },
    { barcode: '479100010002', name: 'EH Vanilla 2L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 1250, wholesalePrice: 1300, retailPrice: 1450, stock: 35, expiryDate: '2026-12-31', isDeleted: false },
    { barcode: '479100010003', name: 'EH Vanilla Bulk 4.5L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 2400, wholesalePrice: 2450, retailPrice: 2800, stock: 15, expiryDate: '2026-12-31', isDeleted: false },
    { barcode: '479100010011', name: 'EH Chocolate 1L', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 670, wholesalePrice: 700, retailPrice: 780, stock: 45, expiryDate: '2026-11-30', isDeleted: false },
    { barcode: '479100010012', name: 'EH Chocolate 2L', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 1300, wholesalePrice: 1350, retailPrice: 1500, stock: 30, expiryDate: '2026-11-30', isDeleted: false },
    { barcode: '479100010021', name: 'EH Pani Kaju 1L', flavor: 'Pani Kaju (Cashew)', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 750, wholesalePrice: 800, retailPrice: 950, stock: 40, expiryDate: '2027-01-15', isDeleted: false },
    { barcode: '479100010022', name: 'EH Pani Kaju 2L', flavor: 'Pani Kaju (Cashew)', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 1450, wholesalePrice: 1500, retailPrice: 1750, stock: 25, expiryDate: '2027-01-15', isDeleted: false },
    { barcode: '479100010031', name: 'EH Fruit & Nut 1L', flavor: 'Fruit & Nut', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 750, wholesalePrice: 800, retailPrice: 950, stock: 30, expiryDate: '2026-12-01', isDeleted: false },
    { barcode: '479100010041', name: 'EH Karthacolomban (Mango) 1L', flavor: 'Mango', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 700, wholesalePrice: 750, retailPrice: 850, stock: 20, expiryDate: '2026-10-10', isDeleted: false },
    { barcode: '479100010051', name: 'EH Faluda 1L', flavor: 'Faluda', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 700, wholesalePrice: 750, retailPrice: 850, stock: 15, expiryDate: '2026-10-10', isDeleted: false },
    { barcode: '479100010061', name: 'EH Hakuru Mix 1L', flavor: 'Hakuru Mix', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 750, wholesalePrice: 800, retailPrice: 900, stock: 25, expiryDate: '2026-12-05', isDeleted: false },
    { barcode: '479100010071', name: 'EH Very Berry 1L', flavor: 'Berry', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 720, wholesalePrice: 760, retailPrice: 880, stock: 18, expiryDate: '2026-11-20', isDeleted: false },
    { barcode: '479100010101', name: 'EH Wonder Bar (Vanilla/Choc)', flavor: 'Vanilla & Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 80, wholesalePrice: 85, retailPrice: 100, stock: 150, expiryDate: '2026-06-30', isDeleted: false },
    { barcode: '479100010102', name: 'EH Necto Ice (Popsicle)', flavor: 'Necto', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 40, wholesalePrice: 45, retailPrice: 60, stock: 200, expiryDate: '2026-05-30', isDeleted: false },
    { barcode: '479100010103', name: 'EH Orange Barley Ice (Popsicle)', flavor: 'Orange Barley', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 40, wholesalePrice: 45, retailPrice: 60, stock: 200, expiryDate: '2026-05-30', isDeleted: false },
    { barcode: '479100010104', name: 'EH IMORICH French Vanilla 1L', flavor: 'Premium Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 1100, wholesalePrice: 1150, retailPrice: 1350, stock: 12, expiryDate: '2026-12-31', isDeleted: false },
    { barcode: '479100010105', name: 'EH IMORICH Chocolate 1L', flavor: 'Premium Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Elephant House', costPrice: 1150, wholesalePrice: 1200, retailPrice: 1400, stock: 10, expiryDate: '2026-12-31', isDeleted: false },

    // Cargills Magic - 479 prefix
    { barcode: '479200020001', name: 'Magic Vanilla 1L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 640, wholesalePrice: 670, retailPrice: 730, stock: 45, expiryDate: '2026-11-30', isDeleted: false },
    { barcode: '479200020002', name: 'Magic Chocolate 1L', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 660, wholesalePrice: 690, retailPrice: 750, stock: 40, expiryDate: '2026-11-30', isDeleted: false },
    { barcode: '479200020003', name: 'Magic Butterscotch 1L', flavor: 'Butterscotch', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 700, wholesalePrice: 740, retailPrice: 850, stock: 25, expiryDate: '2026-10-15', isDeleted: false },
    { barcode: '479200020004', name: 'Magic Fruit & Nut 1L', flavor: 'Fruit & Nut', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 740, wholesalePrice: 780, retailPrice: 900, stock: 35, expiryDate: '2026-12-05', isDeleted: false },
    { barcode: '479200020005', name: 'Magic Heavenly Chocolate 1L', flavor: 'Premium Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 850, wholesalePrice: 890, retailPrice: 1050, stock: 18, expiryDate: '2027-01-20', isDeleted: false },
    { barcode: '479200020006', name: 'Magic Vanilla & Choc Chips 1L', flavor: 'Choc Chips', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 710, wholesalePrice: 750, retailPrice: 850, stock: 28, expiryDate: '2026-12-10', isDeleted: false },
    { barcode: '479200020007', name: 'Magic Faluda 1L', flavor: 'Faluda', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 680, wholesalePrice: 710, retailPrice: 800, stock: 22, expiryDate: '2026-11-05', isDeleted: false },
    { barcode: '479200020101', name: 'Magic Traffic Light (Popsicle)', flavor: 'Mixed Fruit', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 45, wholesalePrice: 50, retailPrice: 65, stock: 150, expiryDate: '2026-08-15', isDeleted: false },
    { barcode: '479200020102', name: 'Magic Cone (Vanilla/Choc)', flavor: 'Vanilla/Choc Cone', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Cargills Magic', costPrice: 100, wholesalePrice: 110, retailPrice: 130, stock: 80, expiryDate: '2026-09-01', isDeleted: false },

    // Kotmale (Includes Pani Kaju which is famous) - 479 prefix
    { barcode: '479300030001', name: 'Kotmale Vanilla 1L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Kotmale', costPrice: 630, wholesalePrice: 660, retailPrice: 720, stock: 30, expiryDate: '2026-10-30', isDeleted: false },
    { barcode: '479300030002', name: 'Kotmale Chocolate 1L', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Kotmale', costPrice: 650, wholesalePrice: 680, retailPrice: 740, stock: 25, expiryDate: '2026-10-30', isDeleted: false },
    { barcode: '479300030003', name: 'Kotmale Pani Kaju 1L', flavor: 'Pani Kaju', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Kotmale', costPrice: 720, wholesalePrice: 760, retailPrice: 880, stock: 50, expiryDate: '2027-01-10', isDeleted: false },
    { barcode: '479300030004', name: 'Kotmale Fruit & Nut 1L', flavor: 'Fruit & Nut', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Kotmale', costPrice: 720, wholesalePrice: 760, retailPrice: 880, stock: 20, expiryDate: '2026-11-25', isDeleted: false },
    
    // Highland (Milco) - 479 prefix
    { barcode: '479400040001', name: 'Highland Vanilla 1L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Highland', costPrice: 680, wholesalePrice: 710, retailPrice: 780, stock: 15, expiryDate: '2026-12-01', isDeleted: false },
    { barcode: '479400040002', name: 'Highland Chocolate 1L', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Highland', costPrice: 700, wholesalePrice: 730, retailPrice: 800, stock: 12, expiryDate: '2026-12-01', isDeleted: false },
    { barcode: '479400040003', name: 'Highland Strawberry 1L', flavor: 'Strawberry', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Highland', costPrice: 700, wholesalePrice: 730, retailPrice: 800, stock: 10, expiryDate: '2026-12-01', isDeleted: false },

    // Pelican / Alerics / Other Local Brands
    { barcode: '479500050001', name: 'Pelican Vanilla 1L', flavor: 'Vanilla', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Pelican', costPrice: 580, wholesalePrice: 620, retailPrice: 680, stock: 20, expiryDate: '2026-09-30', isDeleted: false },
    { barcode: '479500050002', name: 'Pelican Chocolate 1L', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන', company: 'Pelican', costPrice: 600, wholesalePrice: 640, retailPrice: 700, stock: 18, expiryDate: '2026-09-30', isDeleted: false },
    
    // In-house brand (Example custom products for the agency)
    { barcode: '479999990001', name: 'Frostbite Special Vanilla 2L', flavor: 'Vanilla', type: 'අපගේ නිෂ්පාදන', company: 'Frostbite', costPrice: 900, wholesalePrice: 1000, retailPrice: 1200, stock: 60, expiryDate: '2027-05-01', isDeleted: false },
    { barcode: '479999990002', name: 'Frostbite Choco Dream 2L', flavor: 'Chocolate', type: 'අපගේ නිෂ්පාදන', company: 'Frostbite', costPrice: 950, wholesalePrice: 1050, retailPrice: 1250, stock: 45, expiryDate: '2027-05-01', isDeleted: false },
    { barcode: '479999990003', name: 'Frostbite Berry Blast Bulk 5L', flavor: 'Mixed Berry', type: 'අපගේ නිෂ්පාදන', company: 'Frostbite', costPrice: 2100, wholesalePrice: 2400, retailPrice: 3000, stock: 20, expiryDate: '2027-06-15', isDeleted: false },
    { barcode: '479999990004', name: 'Frostbite Mango Punch Bulk 5L', flavor: 'Mango', type: 'අපගේ නිෂ්පාදන', company: 'Frostbite', costPrice: 2000, wholesalePrice: 2300, retailPrice: 2900, stock: 25, expiryDate: '2027-06-15', isDeleted: false },
    { barcode: '479999990005', name: 'Frostbite Special Cashew Nut 1L', flavor: 'Cashew (Pani Kaju)', type: 'අපගේ නිෂ්පාදන', company: 'Frostbite', costPrice: 600, wholesalePrice: 700, retailPrice: 900, stock: 80, expiryDate: '2027-08-10', isDeleted: false }
];

window.seedDatabase = async () => {
    try {
        const count = await db.products.count();
        if (count > 0) {
            if(!confirm('දැනට පද්ධතියේ භාණ්ඩ තියෙනවා. ඒවා මකාදමා අලුතින් ලංකාවේ ප්‍රසිද්ධ අයිස්ක්‍රීම් වර්ග 40ක් එකතු කිරීමට අවශ්‍යද? (Yes එබුවොත් පරණ තොග මැකීයයි)')) {
                return;
            }
            await db.products.clear();
        }
        
        // Add all products securely
        await db.products.bulkAdd(ICE_CREAM_DB_SEED);
        
        // Refresh UI
        if(typeof loadInventory === 'function') loadInventory();
        if(typeof loadPOSProducts === 'function') loadPOSProducts();
        
        alert('සාර්ථකයි!🐘🍦 සිලෝන් කෝල්ඩ් ස්ටෝර්ස් (Elephant House), Cargills Magic, Kotmale, Highland සහ තවත් අයිස්ක්‍රීම් වර්ග සිස්ටම් එකට ඇතුළත් කරන ලදී!');
    } catch(err) {
        console.error("Seeding Error: ", err);
        alert("දෝෂයක්: " + err.message);
    }
};
