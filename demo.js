// Made-up records for "Look around with sample data". None of this is real.
window.demoData = function () {
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  let n = 0;
  const id = () => 'demo' + (++n);
  const Properties = [
    ['Maple Street', '1420 Maple St, Los Angeles, CA', 'Duplex', 'Front, Back', 4, 2, 1850, 1928, 24],
    ['Juniper Court', '88 Juniper Ct, Los Angeles, CA', 'Apartment building', '1, 2, 3, 4', 8, 4, 3600, 1961, 200],
    ['The Bungalow', '2307 Alder Ave, Los Angeles, CA', 'House', '', 3, 2, 1420, 1936, 150],
    ['Birch Triplex', '615 Birch Pl, Los Angeles, CA', 'Triplex', 'A, B, C', 6, 3, 2700, 1954, 310],
    ['Hillside House', '4410 Laurel Way, Los Angeles, CA', 'House', 'Main house, Studio', 4, 3, 2100, 1972, 95],
    ['Cedar Condo', '901 Cedar Blvd #12, Los Angeles, CA', 'Condo', '', 2, 2, 1080, 1998, 260],
    ['Olive Duplex', '3318 Olive Dr, Los Angeles, CA', 'Duplex', 'Upper, Lower', 4, 2, 1900, 1941, 40],
    ['Sycamore House', '727 Sycamore Ter, Los Angeles, CA', 'House', '', 4, 2, 1760, 1949, 180]
  ].map(p => ({ ID: id(), Name: p[0], Address: p[1], Type: p[2], Units: p[3], Status: 'Rental', Bedrooms: p[4], Bathrooms: p[5], 'Square Feet': p[6], 'Year Built': p[7],
    'Insurance Company': 'Example Mutual', 'Policy Number': 'SAMPLE-' + p[7], 'Insurance Renewal': day(p[8]), Utilities: 'Tenants pay power and gas. Water and trash are included.', 'Access and Shutoffs': 'Water shutoff by the front hose bib. Breaker panel on the north wall.' }));
  const Tenants = [
    ['Ana Beltran', 0, 'Front', 1450, 210], ['Leo Beltran', 0, 'Front', 1450, 210], ['Priya Nair', 0, 'Back', 2350, 38],
    ['Marcus Hill', 1, '1', 1950, 300], ['Dana Whitlock', 1, '2', 1000, 120], ['Sam Okafor', 1, '2', 1000, 120], ['Grace Lin', 1, '3', 2050, 0],
    ['Tobias Reed', 2, '', 1300, 160], ['Hannah Cole', 2, '', 1300, 160], ['Ines Duarte', 2, '', 1300, 160],
    ['Omar Farouk', 3, 'A', 2200, 75], ['Julia Stein', 3, 'B', 1125, 240], ['Ravi Menon', 3, 'B', 1125, 240], ['Colette Byrne', 3, 'C', 2150, 330],
    ['Patrick Dunn', 4, 'Main house', 1900, 280], ['Keiko Mori', 4, 'Main house', 1900, 280], ['Andre Silva', 4, 'Studio', 1500, 0],
    ['Naomi Price', 5, '', 2900, 190], ['Eli Vargas', 6, 'Upper', 1200, 52], ['Tess Vargas', 6, 'Upper', 1200, 52], ['Yusuf Kaya', 6, 'Lower', 2300, 265],
    ['Ben Archer', 7, '', 1150, 140], ['Lucy Archer', 7, '', 1150, 140], ['Noor Haddad', 7, '', 1150, 140]
  ].map((t, i) => ({ ID: id(), Name: t[0], Email: t[0].toLowerCase().replace(' ', '.') + '@example.com', Mobile: '(213) 555-01' + (10 + i), Property: Properties[t[1]].Name, Unit: t[2], Status: 'Current',
    Rent: t[3], 'Rent Due Day': 1, Deposit: t[3], 'Lease Type': t[4] ? 'Fixed term' : 'Month to month', 'Lease Start': day((t[4] || 100) - 365), 'Lease End': t[4] ? day(t[4]) : '', Pets: i % 6 ? '' : 'One cat' }));
  Tenants.push({ ID: id(), Name: 'Mira Castell', Email: 'mira.castell@example.com', Mobile: '(213) 555-0140', Property: 'Juniper Court', Unit: '4', Status: 'Applicant', Comments: 'Would like to move in next month.' });
  const Vendors = [
    ['Rosa Quintero', 'Quintero Plumbing', 'Plumber'], ['Dev Patel', 'Bright Line Electric', 'Electrician'],
    ['Walt Jensen', 'Jensen Appliance Repair', 'Appliance repair'], ['Kim Tran', 'Tran Painting', 'Painter'], ['Luis Ortega', 'Ortega Heating and Air', 'Heating and AC']
  ].map((v, i) => ({ ID: id(), Name: v[0], Company: v[1], Trade: v[2], Mobile: '(323) 555-01' + (50 + i), Email: v[0].split(' ')[0].toLowerCase() + '@example.com' }));
  const Items = [
    ['Living room walls', 'Paint', 0, 'Front', 'Living room', { Brand: 'Sample Paint Co.', 'Paint Color': 'Harbor Fog', 'Paint Code': 'SP-214', 'Paint Finish': 'Eggshell', Swatch: '#b9c7c9', Vendor: 'Kim Tran' }],
    ['Kitchen cabinets', 'Paint', 0, 'Front', 'Kitchen', { Brand: 'Sample Paint Co.', 'Paint Color': 'Deep Lagoon', 'Paint Code': 'SP-388', 'Paint Finish': 'Semi-gloss', Swatch: '#2f5f6b', Vendor: 'Kim Tran' }],
    ['Washer', 'Washer', 0, 'Front', 'Laundry', { Brand: 'Whirlpool', Model: 'Sample WTW-1', 'Purchase Date': day(-340), Price: 749, 'Warranty Ends': day(25), Vendor: 'Walt Jensen' }],
    ['Dryer', 'Dryer', 0, 'Front', 'Laundry', { Brand: 'Whirlpool', Model: 'Sample WED-1', 'Purchase Date': day(-340), Price: 699, 'Warranty Ends': day(25), Vendor: 'Walt Jensen' }],
    ['Water heater', 'Water heater', 0, 'Back', 'Closet', { Brand: 'Rheem', Model: 'Sample 40G', 'Purchase Date': day(-900), Price: 1180, 'Warranty Ends': day(1300), Vendor: 'Rosa Quintero' }],
    ['Refrigerator', 'Refrigerator', 1, '3', 'Kitchen', { Brand: 'LG', Model: 'Sample LT-18', 'Purchase Date': day(-500), Price: 899, 'Warranty Ends': day(-135) }],
    ['Bedroom walls', 'Paint', 2, '', 'Main bedroom', { Brand: 'Sample Paint Co.', 'Paint Color': 'Clay Pot', 'Paint Code': 'SP-107', 'Paint Finish': 'Matte', Swatch: '#c98263' }],
    ['Exterior trim', 'Paint', 2, '', 'Exterior', { Brand: 'Sample Paint Co.', 'Paint Color': 'Porch White', 'Paint Code': 'SP-002', 'Paint Finish': 'Gloss', Swatch: '#f1ede2' }],
    ['Mini split', 'Heating and AC', 4, 'Studio', 'Living area', { Brand: 'Mitsubishi', Model: 'Sample MS-9', 'Purchase Date': day(-200), Price: 2400, 'Warranty Ends': day(1600), Vendor: 'Luis Ortega' }],
    ['Dishwasher', 'Dishwasher', 7, '', 'Kitchen', { Brand: 'Bosch', Model: 'Sample SHE-3', 'Purchase Date': day(-60), Price: 949, 'Warranty Ends': day(305) }]
  ].map(i => Object.assign({ ID: id(), Name: i[0], Type: i[1], Property: Properties[i[2]].Name, Unit: i[3], Room: i[4], Condition: 'Good' }, i[5]));
  Object.assign(Items[2], { 'Bought From': 'Sample Appliance Store', 'Order Number': 'SAMPLE-1001', 'Invoice Number': 'INV-SAMPLE-1', 'Total Paid': 861.35, 'Paid With': 'Visa' });
  const Warranties = [
    [Items[2], 'Sample Protection Plan', 129, -340, 755], [Items[8], 'Sample Home Cover', 240, -200, 1625]
  ].map((w, i) => ({ ID: id(), Name: w[0].Name + ' extra warranty', 'Item ID': w[0].ID, Item: w[0].Name, Property: w[0].Property, Unit: w[0].Unit, Provider: w[1], 'Contract Number': 'SAMPLE-PLAN-' + (i + 1), Cost: w[2], 'Purchase Date': day(w[3]), 'Cover Starts': day(w[3]), 'Cover Ends': day(w[4]), 'What Is Covered': 'Parts and labor', 'Claim Phone': '(800) 555-0199' }));
  return { Properties, Tenants, Vendors, Items, 'Extra Warranties': Warranties };
};
