const pw = require('/workspace/veyra-burning/node_modules/playwright');
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = opts => launch({...opts, channel: undefined, executablePath:'/usr/bin/chromium'});
