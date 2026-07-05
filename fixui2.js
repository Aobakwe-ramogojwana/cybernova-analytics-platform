const fs = require('fs');
let c = fs.readFileSync('screens/AdminDashboardScreen.js', 'utf8');

// Update all escalation cards - both in overview and escalations tab
// Pattern for the overview section (lines 623-650)
c = c.replace(
  /<View style={styles\.escRight}>\s*<Text style={styles\.escTime}>\{"{"}"{"{"}fmtDate\(e\.requestedAt\){"}"}"{"}"<\/Text>\s*<View style={styles\.escOpenBtn}>\s*<Ionicons name="chatbubble-outline" size={13} color="#ff4757" \/>\s*<Text style={styles\.escOpenText}>Open Chat<\/Text>\s*<\/View>\s*<\/View>\s*<\/TouchableOpacity>/g,
  `<View style={styles.escRight}>
                    <Text style={styles.escTime}>{"{"}{fmtDate(e.requestedAt)}{"}"</Text>
                    <View style={styles.escActions}>
                      <TouchableOpacity onPress={() => openEscalationChat(e)} style={styles.escOpenBtn}>
                        <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />
                        <Text style={styles.escOpenText}>Open Chat</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteEscalation(e.id)} style={styles.escDeleteBtn}>
                        <Ionicons name="trash-outline" size={14} color="#ff4757" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>`
);

fs.writeFileSync('screens/AdminDashboardScreen.js', c);
console.log('UI updated');