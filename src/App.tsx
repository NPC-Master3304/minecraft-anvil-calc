import React from "react";
import "./App.scss";

import Item from "./components/item";
import Step from "./components/step";
import enchantments from "./data/enchantments.json";
import items from "./data/items.json";
import { AnvilResults, CombineItemsError, filterItemsForEdition, getDisplayName, getItemData, instanceOfCombineItemsError, loadPresetForEdition, MAX_ANVIL_COST } from "./utils/item";
// import { combineItems } from "./utils/item"; //for debugging
import { Alert, Button, Form, Table } from "react-bootstrap";
import Select, { SingleValue } from "react-select";
import Worker from 'worker-loader!./utils/worker';
import { levelToExperience } from "./utils/helpers";
import { darkSelectStyles, darkSelectTheme } from "./utils/selectTheme";


// Presets
import helmet_preset from "./data/helmet_preset.json";
import chestplate_preset from "./data/chestplate_preset.json";
import leggings_preset from "./data/leggings_preset.json";
import boots_preset from "./data/boots_preset.json";
import sword_sharpness_preset from "./data/sword_sharpness_preset.json";
import axe_sharpness_preset from "./data/axe_sharpness_preset.json";
import bow_preset from "./data/bow_preset.json";
import crossbow_multishot_preset from "./data/crossbow_multishot_preset.json";
import crossbow_piercing_preset from "./data/crossbow_piercing_preset.json";
import trident_channeling_preset from "./data/trident_channeling_preset.json";
import trident_riptide_preset from "./data/trident_riptide_preset.json";
import pickaxe_fortune_preset from "./data/pickaxe_fortune_preset.json";
import pickaxe_silk_touch_preset from "./data/pickaxe_silk_touch_preset.json";
import shovel_fortune_preset from "./data/shovel_fortune_preset.json";
import shovel_silk_touch_preset from "./data/shovel_silk_touch_preset.json";
import hoe_fortune_preset from "./data/hoe_fortune_preset.json";
import hoe_silk_touch_preset from "./data/hoe_silk_touch_preset.json";
import brush_preset from "./data/brush_preset.json";
import elytra_preset from "./data/elytra_preset.json";
import mace_breach_preset from "./data/mace_breach_preset.json";
import spear_preset from "./data/spear_preset.json";
import { Enchantment, ItemData, ItemSpecification, Preset, Settings, StepData } from "./models";

export type SelectValue = SingleValue<{
  value: string,
  label: string | null
}>

const worker = new Worker();
const presets: { [key: string]: Preset } = {
  clear: {
    data: [],
    display_name: "Clear",
  },
  helmet: {
    data: helmet_preset,
    display_name: "Helmet",
  },
  chestplate: {
    data: chestplate_preset,
    display_name: "Chestplate",
  },
  leggings: {
    data: leggings_preset,
    display_name: "Leggings",
  },
  boots: {
    data: boots_preset,
    display_name: "Boots",
  },
  sword_sharpness: {
    data: sword_sharpness_preset,
    display_name: "Sword (Sharpness)",
  },
  axe_sharpness: {
    data: axe_sharpness_preset,
    display_name: "Axe (Sharpness, Silk Touch)",
  },
  mace_breach_preset: {
    data: mace_breach_preset,
    display_name: "Mace (Breach)",
  },
  spear: {
    data: spear_preset,
    display_name: "Spear (Sharpness, Lunge)",
    java_only: true,
  },
  bow: {
    data: bow_preset,
    display_name: "Bow"
  },
  crossbow_multishot: {
    data: crossbow_multishot_preset,
    display_name: "Crossbow (Multishot)",
  },
  crossbow_piercing: {
    data: crossbow_piercing_preset,
    display_name: "Crossbow (Piercing)",
  },
  trident_channeling: {
    data: trident_channeling_preset,
    display_name: "Trident (Channeling)",
  },
  trident_riptide: {
    data: trident_riptide_preset,
    display_name: "Trident (Riptide)",
  },
  pickaxe_fortune: {
    data: pickaxe_fortune_preset,
    display_name: "Pickaxe (Fortune)",
  },
  pickaxe_silk_touch: {
    data: pickaxe_silk_touch_preset,
    display_name: "Pickaxe (Silk Touch)",
  },
  shovel_fortune: {
    data: shovel_fortune_preset,
    display_name: "Shovel (Fortune)",
  },
  shovel_silk_touch: {
    data: shovel_silk_touch_preset,
    display_name: "Shovel (Silk Touch)",
  },
  hoe_fortune: {
    data: hoe_fortune_preset,
    display_name: "Hoe (Fortune)",
  },
  hoe_silk_touch: {
    data: hoe_silk_touch_preset,
    display_name: "Hoe (Silk Touch)",
  },
  brush: {
    data: brush_preset,
    display_name: "Brush",
  },
  elytra: {
    data: elytra_preset,
    display_name: "Elytra",
  }
};


interface Results {
  steps: Array<StepData>,
  status?: string,
  cost?: number
}

interface AppState {
  items_to_combine: Array<ItemData>,
  results: Results,
  nextIndex: number,
  settings: Settings,
  navOpen: boolean,
  itemToAdd?: string,
  preset?: string
}

class App extends React.Component<Record<string, never>, AppState> {
  constructor(props: Record<string, never>) {
    super(props);
    this.state = this.getInitialState();
  }

  getInitialState(): AppState {
    const params = new URLSearchParams(window.location.search);
    const newState: AppState = {
      items_to_combine: JSON.parse(params.get("items") ?? "null") ?? [],
      results: {
        steps: [],
        status: "No items or items cannot be combined.",
      },
      nextIndex: 0,
      navOpen: false,
      settings: { 
        java_edition: JSON.parse(params.get("settings_java_edition") ?? "null") ?? false,
        allow_multiple_armor_enhancements: JSON.parse(params.get("settings_allow_multiple_armor_enhancements") ?? "null") ?? false
       },
    }

    return newState;
  }

  componentDidMount() {
    if (this.state.items_to_combine.length > 0) {
      this.combine(this.state.items_to_combine, this.state.settings);
    }
  }

  setUrlState(items_to_combine: Array<ItemData>, settings?: Settings) {
    const url = new URL(window.location.href);
    const params = new URLSearchParams();
    params.append("items", JSON.stringify(items_to_combine));
    if (settings) {
      params.append("settings_java_edition", settings.java_edition.toString());
      params.append("settings_allow_multiple_armor_enhancements", settings.allow_multiple_armor_enhancements.toString());
    }
    url.search = params.toString();
    window.history.replaceState(null, '', url);
  }

  getAddOptions() {
    // e.g., if boots is in items_to_combine, the type is boots
    const to_combine_item_type = this.state.items_to_combine.reduce<string | null>(
      (type, item) => {
        return type || item.name === "book" ? type : item.name;
      },
      null
    );
    // Include if there is no type, the type matches, or if it's a book
    const filtered_items = (items as Array<ItemSpecification>).filter((item) => {
      return (
        (this.state.settings.java_edition || !item.java_only) &&
        (!to_combine_item_type ||
          item.name === to_combine_item_type ||
          item.name === "book")
      );
    });
    return filtered_items.map((item) => {
      return { value: item.name, label: getDisplayName(item.name) };
    });
  }

  // componentDidMount() {
  //Preload preset
  // this.setState({ items_to_combine: addIndexes(test_preset) });
  // this.combineAndSetState(addIndexes(test_preset));

  //   //Use the following line to debug (no worker)
  // combineItems(addIndexes(test_preset));
  // }

  combineAndSetState(items_to_combine: Array<ItemData>, settings?: Settings) {
    this.setUrlState(items_to_combine, settings);
    this.setState({
      items_to_combine: items_to_combine
    });
    this.combine(items_to_combine, settings);
  }

  combine(items_to_combine: Array<ItemData>, settings?: Settings) {
    this.setState({
      results: { steps: [], status: "Loading..." },
    });
    worker.postMessage({ items: items_to_combine, settings: settings || this.state.settings });
    worker.addEventListener("message", (event: MessageEvent<AnvilResults | CombineItemsError>) => {
      const results = event.data;
      let finalResults: Results;
      if (instanceOfCombineItemsError(results)) {
        finalResults = {
          steps: [],
          status: results.status
        }
      } else {
        finalResults = {
          steps: results.steps,
          cost: results.cost,
        }
      }
      this.setState({
        results: finalResults
      });
    });
  }

  changeItemToAdd(e: SelectValue) {
    if (!e?.value) {
      throw new Error('Error: no item to add');
    }
    this.setState({
      itemToAdd: e.value,
    });
  }

  addItem() {
    if (this.state.itemToAdd) {
      const new_items_to_combine: Array<ItemData> = [
        ...this.state.items_to_combine,
        {
          name: this.state.itemToAdd,
          enchantments: new Array<Enchantment>(),
          index: this.state.nextIndex,
          penalty: 0
        },
      ];
      this.setState({
        nextIndex: this.state.nextIndex + 1,
      });
      this.combineAndSetState(new_items_to_combine);
    }
  }

  deleteItem(index: number) {
    const new_items_to_combine = this.state.items_to_combine.filter(
      (item) => item.index !== index
    );
    this.combineAndSetState(new_items_to_combine);
  }

  getPresetOptions() {
    return Object.entries(presets)
      .filter((entry) => this.state.settings.java_edition || !entry[1].java_only)
      .map((entry) => {
        return { value: entry[0], label: entry[1].display_name };
      });
  }

  changePreset(e: SelectValue) {
    if (e) {
      this.setState({
        preset: e.value,
      });
    }
  }

  setPreset() {
    if (this.state.preset) {
      const preset = presets[this.state.preset];
      const isJavaEdition = this.state.settings.java_edition;
      // Still selected from before Java Edition was switched off
      if (preset.java_only && !isJavaEdition) {
        return;
      }
      const new_items_to_combine = loadPresetForEdition(preset.data, isJavaEdition);
      this.setState({
        nextIndex: new_items_to_combine.length,
      });
      this.combineAndSetState(new_items_to_combine);
    }
  }

  changeItemPenalty(e: React.ChangeEvent<HTMLInputElement>, item_index: number) {
    if (!(e.target)) {
      return;
    }
    let new_items_to_combine = [...this.state.items_to_combine];
    const modifiedItem = new_items_to_combine.find(
      (item) => item.index === item_index
    );
    if (!modifiedItem) {
      throw new Error('Error: changeItemPenalty could not find modified item');
    }
    modifiedItem.penalty = e.target.valueAsNumber;
    new_items_to_combine = [
      ...new_items_to_combine.filter((item) => item.index !== item_index),
      modifiedItem,
    ];
    new_items_to_combine.sort((item_a, item_b) => item_a.index - item_b.index);
    this.combineAndSetState(new_items_to_combine);
  }

  getEnchantmentMaxLevel(enchantmentName: string): number {
    const enchantmentSpecification = enchantments.find(
      (enchantment) => enchantment.name === enchantmentName
    );
    const level = enchantmentSpecification?.base_max_level ?? enchantmentSpecification?.max_level
    if (!level) {
      throw new Error('Error: could not get max enchantment level.')
    }
    return level;
  }

  addEnchantment(e: SelectValue, item_index: number) {
    const new_items_to_combine = [...this.state.items_to_combine];
    const new_item = new_items_to_combine.find(
      (item) => item.index === item_index
    );
    if (e?.value && new_item) {
      new_item.enchantments = [
        ...new_item.enchantments,
        {
          name: e.value,
          level: this.getEnchantmentMaxLevel(e.value),
        },
      ];
      this.combineAndSetState(new_items_to_combine);
    }
  }

  deleteEnchantment(item_index: number, enchantment: Enchantment) {
    const new_items_to_combine = [...this.state.items_to_combine];
    const new_item = new_items_to_combine.find(
      (item) => item.index === item_index
    );
    if (!new_item) {
      throw new Error('Error: could not delete Enchantment.');
    }
    new_item.enchantments = new_item.enchantments.filter(
      (filter_enchantment) => filter_enchantment.name !== enchantment.name
    );
    this.combineAndSetState(new_items_to_combine);
  }

  changeEnchantmentLevel(e: React.ChangeEvent<HTMLInputElement>, item_index: number, enchantment: Enchantment) {
    if (!e.target) {
      return;
    }
    const new_items_to_combine = [...this.state.items_to_combine];
    const new_item = new_items_to_combine.find(
      (item) => item.index === item_index
    );
    if (!new_item) {
      throw new Error('Error: could not change Enchantment level.');
    }
    const new_enchantment = new_item.enchantments.find(
      (find_enchantment) => find_enchantment.name === enchantment.name
    );
    if (!new_enchantment) {
      throw new Error('Error: could not change Enchantment level.');
    }
    new_enchantment.level = e.target.valueAsNumber;
    this.combineAndSetState(new_items_to_combine);
  }

  checkPreserve(e: React.ChangeEvent<HTMLInputElement>, item_index: number, enchantment: Enchantment) {
    if (!e.target) {
      return;
    }
    const new_items_to_combine = [...this.state.items_to_combine];
    const new_item = new_items_to_combine.find(
      (item) => item.index === item_index
    );
    if (!new_item) {
      throw new Error('Error: could not check preserve.');
    }
    const new_enchantment = new_item.enchantments.find(
      (find_enchantment) => find_enchantment.name === enchantment.name
    );
    if (!new_enchantment) {
      throw new Error('Error: could not check preserve.');
    }
    new_enchantment.preserve = e.target.checked;
    this.combineAndSetState(new_items_to_combine);
  }

  checkJavaEdition(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target) {
      return;
    }
    const new_settings = {
      ...this.state.settings,
      java_edition: e.target.checked,
    };
    const new_items_to_combine = filterItemsForEdition(
      this.state.items_to_combine,
      new_settings.java_edition
    );
    this.setState({
      settings: new_settings,
    });
    this.combineAndSetState(new_items_to_combine, new_settings);
  }

  checkAllowMultipleArmorEnhancements(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target) {
      return;
    }
    const new_settings = {
      ...this.state.settings,
      allow_multiple_armor_enhancements: e.target.checked,
    };
    this.setState({
      settings: new_settings,
    });
    this.combineAndSetState(this.state.items_to_combine, new_settings);
  }

  render() {
    const { results, items_to_combine, navOpen } = this.state;
    const totalExperience = results.steps.reduce(
      (total, step) => total + levelToExperience(step.stepCost),
      0
    );
    return (
      <div className="App">
        <header className="site-header">
          <div className="site-header__inner">
            <h1 className="site-header__title">
              <span>Minecraft Anvil Calculator</span>
            </h1>
            <div className="nav-toggle">
              <button
                type="button"
                aria-expanded={navOpen}
                onClick={() => this.setState({ navOpen: !navOpen })}
              >
                Menu
              </button>
            </div>
            <span className="nav-toggle-clear"></span>
            <ul className={`site-header__menu${navOpen ? " is-open" : ""}`}>
              <li>
                <a href="https://github.com/aviettran/minecraft-anvil-calc">
                  Github
                </a>
              </li>
              <li>
                <a href="https://aviettran.github.io/minecraft-anvil-calc/">
                  Original
                </a>
              </li>
            </ul>
            <span className="clear"></span>
          </div>
        </header>

        <div id="container">
          <h2>Items</h2>
          <div className="version-chip">Minecraft 26.3 data</div>

          <div className="controls">
            <div className="controls__field">
              <span className="label-caps">Item</span>
              <Select
                options={this.getAddOptions()}
                onChange={(e) => this.changeItemToAdd(e)}
                placeholder="Items..."
                theme={darkSelectTheme}
                styles={darkSelectStyles}
              />
            </div>
            <Button variant="outline-primary" onClick={() => this.addItem()}>
              Add
            </Button>
            <div className="controls__field">
              <span className="label-caps">Preset</span>
              <Select
                options={this.getPresetOptions()}
                onChange={(e) => this.changePreset(e)}
                placeholder="Presets..."
                theme={darkSelectTheme}
                styles={darkSelectStyles}
              />
            </div>
            <Button variant="outline-primary" onClick={() => this.setPreset()}>
              Select Preset
            </Button>
            <div className="controls__checks">
              <Form.Check
                type="checkbox"
                id="setting-java-edition"
                label="Java Edition"
                onChange={(e) => this.checkJavaEdition(e)}
                defaultChecked={this.state.settings?.java_edition ?? false}
              />
              <Form.Check
                type="checkbox"
                id="setting-multiple-armor"
                label="Allow Multiple Armor Enhancements"
                onChange={(e) => this.checkAllowMultipleArmorEnhancements(e)}
                defaultChecked={this.state.settings?.allow_multiple_armor_enhancements ?? false}
              />
            </div>
          </div>

          {items_to_combine.length === 0 && (
            <p className="item-card__empty">
              No items yet. Add one above, or pick a preset.
            </p>
          )}
          {items_to_combine.map((item) => {
            return (
              <Item
                item={getItemData(item)}
                settings={this.state.settings}
                key={item.index}
                onDelete={() => this.deleteItem(item.index)}
                onAddEnchantment={(e) => this.addEnchantment(e, item.index)}
                onDeleteEnchantment={(enchantment) =>
                  this.deleteEnchantment(item.index, enchantment)
                }
                onChangeLevel={(e, enchantment) =>
                  this.changeEnchantmentLevel(e, item.index, enchantment)
                }
                onChangePenalty={(e) =>
                  this.changeItemPenalty(e, item.index)
                }
                onCheckPreserve={(e, enchantment) =>
                  this.checkPreserve(e, item.index, enchantment)
                }
              ></Item>
            );
          })}

          <h2>Results</h2>
          <ul className="summary">
            <li>
              <span className="label-caps">Total Levels</span>
              <span className="summary__value">{results.cost ?? 0}</span>
            </li>
            <li>
              <span className="label-caps">Total Experience</span>
              <span className="summary__value">{totalExperience}</span>
            </li>
            <li>
              <span className="label-caps">Steps</span>
              <span className="summary__value">{results.steps.length}</span>
            </li>
          </ul>
          {results.status && (
            <p className="summary__status">{results.status}</p>
          )}
          {results.steps.some((step) => step.tooExpensive) && (
            <Alert variant="danger">
              At least one step costs {MAX_ANVIL_COST} levels or more, so the
              anvil will show &quot;Too Expensive!&quot; in survival. Reduce the prior
              work penalties or split the combination.
            </Alert>
          )}

          <div className="steps__scroll">
            <Table>
              <thead>
                <tr>
                  <th>Target</th>
                  <th>Sacrifice</th>
                  <th>Result</th>
                  <th>Step Cost</th>
                  <th>Step Experience</th>
                </tr>
              </thead>
              <tbody>
                {results.steps.map((step, index) => {
                  return <Step step={step} key={index} />;
                })}
              </tbody>
            </Table>
          </div>
        </div>

        <div id="footer">
          <a href="https://github.com/aviettran/minecraft-anvil-calc">
            Anvil Calculator
          </a>{" "}
          is not affiliated with Mojang or Microsoft.
        </div>
      </div>
    );
  }
}

export default App;
