// Class attribute from the names that apply; false, empty and missing names are left out.
export const classes = (...names) => names.filter(Boolean).join(' ');
