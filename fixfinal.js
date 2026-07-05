const fs = require('fs');
let c = fs.readFileSync('screens/AdminDashboardScreen.js', 'utf8');

// Use the actual line endings (\r\n for Windows)
const oldPattern = '                  <View style={styles.escRight}>\r\n                    <Text style={styles.escTime}>{fmtDate(e.requestedAt)}</Text>\r\n                    <View style={styles.escOpenBtn}>\r\n                      <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />\r\n                      <Text style={styles.escOpenText}>Open Chat</Text>\r\n                    </View>\r\n                  </View>';

const newPattern = '                  <View style={styles.escRight}>\r\n                    <Text style={styles.escTime}>{fmtDate(e.requestedAt)}</Text>\r\n                    <View style={styles.escActions}>\r\n                      <TouchableOpacity onPress={() => openEscalationChat(e)} style={styles.escOpenBtn}>\r\n                        <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />\r\n                        <Text style={styles.escOpenText}>Open Chat</Text>\r\n                      </TouchableOpacity>\r\n                      <TouchableOpacity onPress={() => deleteEscalation(e.id)} style={styles.escDeleteBtn}>\r\n                        <Ionicons name="trash-outline" size={14} color="#ff4757" />\r\n                      </TouchableOpacity>\r\n                    </View>\r\n                  </View>';

const newC = c.split(oldPattern).join(newPattern);
fs.writeFileSync('screens/AdminDashboardScreen.js', newC);
console.log('Replaced', c.split(oldPattern).length - 1, 'instances');