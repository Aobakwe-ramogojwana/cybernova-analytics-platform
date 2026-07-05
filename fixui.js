const fs = require('fs');
let c = fs.readFileSync('screens/AdminDashboardScreen.js', 'utf8');

const oldPattern = /<View style={styles\.escOpenBtn}>\s*<Ionicons name="chatbubble-outline" size={13} color="#ff4757" \/>\s*<Text style={styles\.escOpenText}>Open Chat<\/Text>\s*<\/View>\s*<\/View>\s*<\/TouchableOpacity>/g;

const newPattern = `<View style={styles.escActions}>
                        <TouchableOpacity onPress={() => openEscalationChat(e)} style={styles.escOpenBtn}>
                          <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />
                          <Text style={styles.escOpenText}>Open Chat</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => deleteEscalation(e.id)} style={styles.escDeleteBtn}>
                          <Ionicons name="trash-outline" size={14} color="#ff4757" />
                        </TouchableOpacity>
                      </View>
                    </View>
                </TouchableOpacity>`;

c = c.replace(oldPattern, newPattern);
fs.writeFileSync('screens/AdminDashboardScreen.js', c);
console.log('UI updated');