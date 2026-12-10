/**
 * Plugin entry: registers the UI and the two buttons.
 * @format
 */

import {AppRegistry, Image} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_DRAW, BUTTON_GUIDES} from './src/buttons';

AppRegistry.registerComponent(appName, () => App);

PluginManager.init();

const icon = Image.resolveAssetSource(require('./assets/icon.png')).uri;

// Toolbar button in NOTE and DOC: opens the screen that draws a one-point fan.
PluginManager.registerButton(1, ['NOTE', 'DOC'], {
  id: BUTTON_DRAW,
  name: 'Perspective',
  icon,
  showType: 1,
});

// Lasso toolbar button, shown only when the selection contains geometric shapes (type 5):
// reads them as marks and draws perspective guides.
PluginManager.registerButton(2, ['NOTE', 'DOC'], {
  id: BUTTON_GUIDES,
  name: 'Draw guides',
  icon,
  editDataTypes: [5],
  showType: 1,
});
