'use strict';

const allowed={
 'fullhouse-theme-v02':/^(aurora|ocean|sunset|forest|midnight)$/,
 'fullhouse-palette-surfaces-v1':/^(on|off)$/,
 'fullhouse-sleep-start-v09':/^([01]\d|2[0-3]):[0-5]\d$/,
 'fullhouse-sleep-hours-v09':/^(?:[1-9]|1[0-6])(?:\.\d{1,2})?$/,
 'fullhouse-duration-display-v07':/^(minutes|hours)$/,
 'fullhouse-modal-layout-v02':/^(horizontal|vertical)$/
};
function validPreferences(value){
 return !!value&&Object.getPrototypeOf(value)===Object.prototype&&
  Object.entries(value).every(([name,text])=>Object.hasOwn(allowed,name)&&typeof text==='string'&&allowed[name].test(text));
}
module.exports={validPreferences,preferenceKeys:Object.keys(allowed)};
