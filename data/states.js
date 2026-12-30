// CIN series identify a jurisdiction, not necessarily the current office.
export const states = Object.freeze({
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh',
  CT: 'Chhattisgarh', DC: 'Delhi', DL: 'Delhi',
  DD: 'Dadra and Nagar Haveli and Daman and Diu',
  DN: 'Dadra and Nagar Haveli and Daman and Diu',
  GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana',
  JH: 'Jharkhand', JK: 'Jammu and Kashmir', KA: 'Karnataka', KL: 'Kerala',
  LD: 'Lakshadweep', LH: 'Ladakh', ME: 'Maharashtra', MH: 'Maharashtra',
  ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh', MR: 'Maharashtra',
  MZ: 'Mizoram', NL: 'Nagaland', OD: 'Odisha', OR: 'Odisha',
  PB: 'Punjab', PN: 'Maharashtra', PY: 'Puducherry', RJ: 'Rajasthan',
  SK: 'Sikkim', TG: 'Telangana', TN: 'Tamil Nadu', TR: 'Tripura',
  TS: 'Telangana', TZ: 'Tamil Nadu', UP: 'Uttar Pradesh', UR: 'Uttarakhand',
  UT: 'Uttarakhand', UW: 'Uttar Pradesh', WB: 'West Bengal', WR: 'West Bengal'
});

export const series = Object.freeze({
  DC: 'ROC Delhi-II', MR: 'ROC Mumbai-II / Navi Mumbai', ME: 'ROC Nagpur',
  UW: 'ROC Uttar Pradesh-II / Noida', WR: 'ROC Kolkata-II',
  PN: 'ROC Pune', TZ: 'ROC Coimbatore',
  DD: 'Daman and Diu', DN: 'Dadra and Nagar Haveli'
});

export const suggestions = Object.freeze({
  CG: 'CT', UK: 'UR or UT', UA: 'UR or UT', LA: 'LH', DH: 'DN or DD'
});
