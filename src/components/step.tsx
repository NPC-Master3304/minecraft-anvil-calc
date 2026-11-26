import React from "react";
import { Badge } from "react-bootstrap";
import { StepData } from "../models";
import {
  numToNumeral,
  levelToExperience,
  getEnchantmentDisplayName,
} from "../utils/helpers";
import { getDisplayName } from "../utils/item";
import Icon from "./icon";

interface StepProps {
  step: StepData
}

class Step extends React.PureComponent<StepProps> {
  render() {
    const { step } = this.props;
    return (
      <tr>
        <td>
          <div className="step-item">
            <Icon name={step.targetItem.name} size={16} />
            <span className="step-item__name">
              {getDisplayName(step.targetItem.name)}
            </span>
            <Badge pill bg="warning">
              {step.targetItem.penalty}
            </Badge>
          </div>
          <div className="step-item__enchantments">
            {step.targetItem.enchantments.map((enchantment, index) => {
              return (
                <Badge
                  key={index}
                  pill
                  bg={enchantment.is_curse ? "danger" : "primary"}
                >
                  {getEnchantmentDisplayName(enchantment.name)}{" "}
                  {numToNumeral(enchantment.level)}
                </Badge>
              );
            })}
          </div>
        </td>
        <td>
          <div className="step-item">
            <Icon name={step.sacrificeItem.name} size={16} />
            <span className="step-item__name">
              {getDisplayName(step.sacrificeItem.name)}
            </span>
            <Badge pill bg="warning">
              {step.sacrificeItem.penalty}
            </Badge>
          </div>
          <div className="step-item__enchantments">
            {step.sacrificeItem.enchantments.map((enchantment, index) => {
              return (
                <Badge
                  key={index}
                  pill
                  bg={enchantment.is_curse ? "danger" : "primary"}
                >
                  {getEnchantmentDisplayName(enchantment.name)}{" "}
                  {numToNumeral(enchantment.level)}
                </Badge>
              );
            })}
          </div>
        </td>
        <td>
          <div className="step-item">
            <Icon name={step.resultingItem.name} size={16} />
            <span className="step-item__name">
              {getDisplayName(step.resultingItem.name)}
            </span>
            <Badge pill bg="warning">
              {step.resultingItem.penalty}
            </Badge>
          </div>
          <div className="step-item__enchantments">
            {step.resultingItem.enchantments.map((enchantment, index) => {
              return (
                <Badge
                  key={index}
                  pill
                  bg={enchantment.is_curse ? "danger" : "primary"}
                >
                  {getEnchantmentDisplayName(enchantment.name)}{" "}
                  {numToNumeral(enchantment.level)}
                </Badge>
              );
            })}
          </div>
        </td>
        <td>
          {step.stepCost}{" "}
          {step.tooExpensive && (
            <Badge pill bg="danger">
              Too Expensive!
            </Badge>
          )}
        </td>
        <td>{levelToExperience(step.stepCost)}</td>
      </tr>
    );
  }
}

export default Step;
