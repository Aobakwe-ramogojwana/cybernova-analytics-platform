const fs = require('fs');
let c = fs.readFileSync('screens/AdminDashboardScreen.js', 'utf8');

// The actual pattern in the file uses 2-space indentation
const oldPattern = `                  <View style={styles.escRight}>
                    <Text style={styles.escTime}>{fmtDate(e.requestedAt)}</Text>
                    <View style={styles.escOpenBtn}>
                      <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />
                      <Text style={styles.escOpenText}>Open Chat</Text>
                    </View>
                  </View>`;

const newPattern = `                  <View style={styles.escRight}>
                    <Text style={styles.escTime}>{fmtDate(e.requestedAt)}</Text>
                    <View style={styles.escActions}>
                      <TouchableOpacity onPress={() => openEscalationChat(e)} style={styles.escOpenBtn}>
                        <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />
                        <Text style={styles.escOpenText}>Open Chat</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteEscalation(e.id)} style={styles.escDeleteBtn}>
                        <Ionicons name="trash-outline" size={14} color="#ff4757" />
                      </TouchableOpacity>
                    </View>
                  </View>`;

c = c.split(oldPattern).join(newPattern);
fs.writeFileSync('screens/AdminDashboardScreen.js', c);
console.log('UI updated');
console.log('Old patterns found:', c.split(newPattern).length - 1);