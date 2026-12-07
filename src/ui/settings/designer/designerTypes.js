// Names of field types in the form designer, shared by the field list and the field properties.
export const designerTypeName = (app, field) => app.t(field.id === 'hidden' ? "Checkbox" : field.id === 'matches' ? "Automatic" : app.columns.fieldTypeNames[field.type] || field.type);
