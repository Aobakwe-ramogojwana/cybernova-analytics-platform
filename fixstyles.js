const fs = require('fs');
const c = fs.readFileSync('screens/AdminDashboardScreen.js', 'utf8');
fs.writeFileSync('screens/AdminDashboardScreen.js', c.replace(
"escOpenText:   { color:'#ff4757', fontSize:11, fontWeight:'700' },",
"escOpenText:   { color:'#ff4757', fontSize:11, fontWeight:'700' },\n  escActions:    { flexDirection:'row', alignItems:'flex-end', gap:8 },\n  escDeleteBtn:  { padding:6, borderRadius:8, backgroundColor:'rgba(255,71,87,0.1)', borderWidth:1, borderColor:'rgba(255,71,87,0.2)' },"
));
console.log('Styles added');