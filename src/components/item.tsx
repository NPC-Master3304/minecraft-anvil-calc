import React from "react";
import {
  Badge,
  Form,
  FormControl,
  InputGroup,
  OverlayTrigger,
  Table,
  Tooltip
} from "react-bootstrap";
import Select, { ActionMeta, GroupBase, StylesConfig } from "react-select";
import { SelectValue } from "../App";
import enchantments from "../data/enchantments.json";
import { Enchantment, EnchantmentSpecification, ItemData, Settings } from "../models";
import { getEnchantmentDisplayName } from "../utils/helpers";
import { checkEnchantmentIsCompatible, getDisplayName } from "../utils/item";
import { darkSelectStyles, darkSelectTheme } from "../utils/selectTheme";
import Icon from "./icon";

const smallerSelect: StylesConfig<SelectValue, false, GroupBase<SelectValue>> = {
  ...darkSelectStyles,
  control: (provided) => ({
    ...provided,
    minHeight: "31px",
    height: "31px",
  }),
  input: (provided) => ({
    ...provided,
    margin: "0px",
  }),
  indicatorsContainer: (provided) => ({
    ...provided,
    height: "31px",
  }),
};

interface ItemProps {
  item: ItemData,
  settings: Settings,
  onDelete: React.MouseEventHandler,
  onAddEnchantment: (option: SelectValue, actionMeta: ActionMeta<SelectValue>) => void,
  onDeleteEnchantment: (enchantment: Enchantment) => void,
  onChangeLevel: (fn: React.ChangeEvent<HTMLInputElement>, enchantment: Enchantment) => void,
  onChangePenalty: (fn: React.ChangeEvent<HTMLInputElement>, index: number) => void,
  onCheckPreserve: (fn: React.ChangeEvent<HTMLInputElement>, enchantment: Enchantment) => void,
}

class Item extends React.PureComponent<ItemProps> {
  getPossibleEnchantmentOptions(item: ItemData, settings: Settings) {
    return (enchantments as Array<EnchantmentSpecification>)
      .map((enchantment) => {
        if (this.props.settings.java_edition && enchantment.java_overrides) {
          return {
            ...enchantment,
            ...enchantment.java_overrides,
          }
        }
        return enchantment;
      })
      .filter(
        (filtered_enchantment) =>
          !item.enchantments.some(
            (some_enchantment) =>
              some_enchantment.name === filtered_enchantment.name
          )
          && checkEnchantmentIsCompatible(item, filtered_enchantment, settings)
          && (this.props.settings.java_edition || !filtered_enchantment.java_only)
      )
      .map((enchantment) => {
        return {
          value: enchantment.name,
          label: getEnchantmentDisplayName(enchantment.name),
        };
      });
  }

  getBookMultiplier(enchantmentSpecification?: EnchantmentSpecification): number | null {
    if (!enchantmentSpecification) {
      return null;
    }
    return this.props.settings.java_edition ? enchantmentSpecification.java_overrides?.book_multiplier ?? enchantmentSpecification.book_multiplier : enchantmentSpecification.book_multiplier;
  }

  getItemMultiplier(enchantmentSpecification?: EnchantmentSpecification): number | null {
    if (!enchantmentSpecification) {
      return null;
    }
    return this.props.settings.java_edition ? enchantmentSpecification.java_overrides?.item_multiplier ?? enchantmentSpecification.item_multiplier : enchantmentSpecification.item_multiplier;
  }

  // Some enchantments may not be available, without penalty, at a high level (e.g., Wind Burst)
  isLevelValid(item: ItemData, enchantment: Enchantment): boolean {
    return enchantment.level - item.penalty > (enchantment.specification?.base_max_level ?? Number.POSITIVE_INFINITY)
  }

  render() {
    const {
      item,
      settings,
      onDelete,
      onAddEnchantment,
      onDeleteEnchantment,
      onChangeLevel,
      onChangePenalty,
      onCheckPreserve,
    } = this.props;

    return (
      <div className="panel item-card">
        <div className="item-card__head">
          <Icon name={item.name} size={32} />
          <h3 className="item-card__name">{getDisplayName(item.name)}</h3>
          <button onClick={onDelete} className="btn-close" aria-label="Remove item">
          </button>
        </div>
        <div className="item-card__controls">
          <div className="item-card__penalty">
            <InputGroup size="sm">
              <InputGroup.Text>Penalty</InputGroup.Text>
              <FormControl
                type="number"
                value={item.penalty || 0}
                min="0"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChangePenalty(e, item.index)}
              />
            </InputGroup>
          </div>
          <div className="item-card__add">
            <Select
              options={this.getPossibleEnchantmentOptions(item, settings)}
              onChange={(e, actionMeta) => onAddEnchantment(e, actionMeta)}
              placeholder="Add enchantments..."
              value={null} //Enchantments added immediately; this should always be null
              theme={darkSelectTheme}
              styles={smallerSelect}
            />
          </div>
        </div>
        {item.enchantments.length === 0 ? (
          <p className="item-card__empty">No enchantments on this item yet.</p>
        ) : (
        <Table>
              <thead>
                <tr>
                  <th>Enchantment</th>
                  <th>Level</th>
                  <th>Item ×</th>
                  <th>Book ×</th>
                  <OverlayTrigger
                    placement="right"
                    overlay={
                      <Tooltip id={`tooltip-${item.index}`}>
                        If mutually exclusive enchantments exist, use this
                        checkbox to choose the one you want.
                      </Tooltip>
                    }
                  >
                    <th>Preserve</th>
                  </OverlayTrigger>
                </tr>
              </thead>
              <tbody>
                {item.enchantments.map((enchantment, index) => (
                  <tr key={index}>

                    <td>{getEnchantmentDisplayName(enchantment.name)} {this.isLevelValid(item, enchantment) &&

                      <OverlayTrigger
                        placement="right"
                        overlay={
                          <Tooltip id={`tooltip-level-warning-${item.index}`}>
                            Item may not be available at this enchantment level without a penalty
                          </Tooltip>
                        }
                      ><Badge pill bg="warning">Warning!</Badge></OverlayTrigger>
                    }</td>
                    <td>
                      <input
                        type="number"
                        value={enchantment.level}
                        min="1"
                        max={enchantment.specification?.max_level ?? 1}
                        onChange={(e) => onChangeLevel(e, enchantment)}
                      />
                    </td>
                    <td>{this.getItemMultiplier(enchantment.specification) ?? 0}</td>
                    <td>{this.getBookMultiplier(enchantment.specification) ?? 0}</td>
                    <td>
                      <Form.Check
                        type="checkbox"
                        id={`preserve-${item.index}-${enchantment.name}`}
                        aria-label={`Preserve ${enchantment.name}`}
                        checked={enchantment.preserve}
                        onChange={(e) => onCheckPreserve(e, enchantment)}
                      />
                    </td>
                    <td>
                      <button
                        onClick={() => onDeleteEnchantment(enchantment)}
                        className="btn-close"
                      >
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
        </Table>
        )}
      </div>
    );
  }
}

export default Item;
