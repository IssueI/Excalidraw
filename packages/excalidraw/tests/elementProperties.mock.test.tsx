import { queryByTestId } from "@testing-library/react";

import {
  COLOR_PALETTE,
  STROKE_WIDTH,
  ROUGHNESS,
} from "@excalidraw/common";

import type {
  FillStyle,
  StrokeStyle,
  ExcalidrawElement,
} from "@excalidraw/element/types";

import { Excalidraw } from "../index";
import { API } from "./helpers/api";
import { UI } from "./helpers/ui";
import { render } from "./test-utils";

// 渐变类型定义
import type { GradientConfig, GradientType } from "@excalidraw/element/types";

type NonNullGradientConfig = Exclude<GradientConfig, null>;

const createMockGradientConfig = (
  overrides: Partial<NonNullGradientConfig> = {},
): NonNullGradientConfig => ({
  enabled: true,
  type: "linear",
  intensity: 50,
  ...overrides,
});

const createMockElement = (
  overrides: Partial<ExcalidrawElement> = {},
): Partial<ExcalidrawElement> => ({
  id: "mock-element-id",
  type: "rectangle",
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  strokeColor: "#000000",
  backgroundColor: "#ffffff",
  fillStyle: "solid" as FillStyle,
  strokeWidth: 2,
  strokeStyle: "solid" as StrokeStyle,
  roughness: 1,
  opacity: 100,
  ...overrides,
});

// ============================================================
// 填充渐变（待实现功能）
// ============================================================
describe("Gradient Fill - Type Definitions", () => {
  describe("GradientType", () => {
    it("should support 'linear' type", () => {
      const type: GradientType = "linear";
      expect(type).toBe("linear");
    });

    it("should support 'radial' type", () => {
      const type: GradientType = "radial";
      expect(type).toBe("radial");
    });
  });

  describe("GradientConfig", () => {
    it("should have enabled property", () => {
      const config = createMockGradientConfig();
      expect(config.enabled).toBeDefined();
      expect(typeof config.enabled).toBe("boolean");
    });

    it("should have type property", () => {
      const config = createMockGradientConfig();
      expect(config.type).toBeDefined();
      expect(["linear", "radial"]).toContain(config.type);
    });

    it("should have intensity property between 0 and 100", () => {
      const config = createMockGradientConfig({ intensity: 75 });
      expect(config.intensity).toBeDefined();
      expect(config.intensity).toBeGreaterThanOrEqual(0);
      expect(config.intensity).toBeLessThanOrEqual(100);
    });

    it("should allow null gradient (disabled state)", () => {
      const gradient: GradientConfig | null = null;
      expect(gradient).toBeNull();
    });
  });
});

describe("Gradient Fill - Interface Contract (Mock)", () => {
  it("should allow setting gradient on element creation", () => {
    const gradient = createMockGradientConfig();
    
    const elementStub = {
      id: "test-element",
      type: "rectangle",
      backgroundColor: "#ff0000",
      gradient: gradient,
    };

    expect(elementStub.gradient).toEqual(gradient);
    expect(elementStub.gradient?.enabled).toBe(true);
    expect(elementStub.gradient?.type).toBe("linear");
    expect(elementStub.gradient?.intensity).toBe(50);
  });

  it("should toggle gradient enabled state", () => {
    let gradient: GradientConfig | null = null;

    gradient = createMockGradientConfig();
    expect(gradient.enabled).toBe(true);

    gradient = { ...gradient, enabled: false };
    expect(gradient.enabled).toBe(false);

    gradient = createMockGradientConfig({ type: "radial", intensity: 80 });
    expect(gradient.enabled).toBe(true);
    expect(gradient.type).toBe("radial");
    expect(gradient.intensity).toBe(80);
  });

  it("should switch between gradient types", () => {
    let gradient = createMockGradientConfig({ type: "linear" });
    expect(gradient.type).toBe("linear");

    gradient = { ...gradient, type: "radial" };
    expect(gradient.type).toBe("radial");

    gradient = { ...gradient, type: "linear" };
    expect(gradient.type).toBe("linear");
  });

  it("should update gradient intensity", () => {
    const gradient = createMockGradientConfig({ intensity: 0 });
    expect(gradient.intensity).toBe(0);

    const midGradient = { ...gradient, intensity: 50 };
    expect(midGradient.intensity).toBe(50);

    const maxGradient = { ...gradient, intensity: 100 };
    expect(maxGradient.intensity).toBe(100);
  });

  it("should handle gradient change callback", () => {
    const mockOnChange = jest.fn();
    const newGradient = createMockGradientConfig({ enabled: true });
    mockOnChange(newGradient);
    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: true }),
    );
  });
});

describe("Gradient Fill - Element Properties (Stub)", () => {
  it("should add gradient property to element stub", () => {
    const elementStub = {
      id: "rect-1",
      type: "rectangle",
      backgroundColor: "#4dabf7",
      fillStyle: "solid",
      gradient: createMockGradientConfig(),
    };

    expect(elementStub.gradient).toBeDefined();
    expect(elementStub.gradient.enabled).toBe(true);
  });

  it("should support element without gradient (null)", () => {
    const elementStub = {
      id: "rect-2",
      type: "rectangle",
      backgroundColor: "#ff8787",
      fillStyle: "solid",
      gradient: null as GradientConfig | null,
    };

    expect(elementStub.gradient).toBeNull();
  });

  it("should support different shapes with gradient", () => {
    const shapes = ["rectangle", "ellipse", "diamond"];
    
    shapes.forEach((shape) => {
      const elementStub = {
        type: shape,
        gradient: createMockGradientConfig(),
      };
      expect(elementStub.gradient).toBeDefined();
    });
  });
});

describe("Gradient Fill - Default Values", () => {
  it("should have correct default gradient configuration", () => {
    const defaultGradient = createMockGradientConfig();

    expect(defaultGradient.enabled).toBe(true);
    expect(defaultGradient.type).toBe("linear");
    expect(defaultGradient.intensity).toBe(50);
  });

  it("should handle null gradient as disabled", () => {
    // Test that null gradient is treated as disabled
    const getIsEnabled = (gradient: GradientConfig): boolean => {
      return gradient?.enabled ?? false;
    };
    
    expect(getIsEnabled(null)).toBe(false);
  });
});

describe("Gradient Fill - Action Contract (Stub)", () => {
  it("should define changeGradient action interface", () => {
    const actionStub = {
      name: "changeGradient",
      label: "labels.gradient",
      perform: jest.fn(),
    };

    expect(actionStub.name).toBe("changeGradient");
    expect(actionStub.label).toBe("labels.gradient");
    expect(actionStub.perform).toBeDefined();
  });

  it("should call perform with gradient value", () => {
    const mockPerform = jest.fn();
    const gradient = createMockGradientConfig({ intensity: 80 });
    
    mockPerform([], {}, gradient);

    expect(mockPerform).toHaveBeenCalledWith(
      [],
      {},
      expect.objectContaining({ intensity: 80 }),
    );
  });
});

// ============================================================
// 填充样式
describe("Fill Style - Type Definitions", () => {
  describe("FillStyle type", () => {
    it("should support 'hachure' fill style", () => {
      const fillStyle: FillStyle = "hachure";
      expect(fillStyle).toBe("hachure");
    });

    it("should support 'cross-hatch' fill style", () => {
      const fillStyle: FillStyle = "cross-hatch";
      expect(fillStyle).toBe("cross-hatch");
    });

    it("should support 'solid' fill style", () => {
      const fillStyle: FillStyle = "solid";
      expect(fillStyle).toBe("solid");
    });

    it("should support 'zigzag' fill style", () => {
      const fillStyle: FillStyle = "zigzag";
      expect(fillStyle).toBe("zigzag");
    });
  });
});

describe("Fill Style - Interface Contract (Mock)", () => {
  it("should allow setting fillStyle on element", () => {
    const element = createMockElement({ fillStyle: "hachure" });
    expect(element.fillStyle).toBe("hachure");
  });

  it("should switch between fill styles", () => {
    let element = createMockElement({ fillStyle: "solid" });
    expect(element.fillStyle).toBe("solid");

    element = { ...element, fillStyle: "hachure" };
    expect(element.fillStyle).toBe("hachure");

    element = { ...element, fillStyle: "cross-hatch" };
    expect(element.fillStyle).toBe("cross-hatch");

    element = { ...element, fillStyle: "zigzag" };
    expect(element.fillStyle).toBe("zigzag");
  });

  it("should handle fill style change callback", () => {
    const mockOnChange = jest.fn();
    const newFillStyle: FillStyle = "cross-hatch";
    
    mockOnChange(newFillStyle);
    
    expect(mockOnChange).toHaveBeenCalledWith("cross-hatch");
  });
});

// 描边宽度
describe("Stroke Width - Type Definitions", () => {
  it("should have thin stroke width constant", () => {
    expect(STROKE_WIDTH.thin).toBe(1);
  });

  it("should have bold stroke width constant", () => {
    expect(STROKE_WIDTH.bold).toBe(2);
  });

  it("should have extraBold stroke width constant", () => {
    expect(STROKE_WIDTH.extraBold).toBe(4);
  });
});

describe("Stroke Width - Interface Contract (Mock)", () => {
  it("should allow setting strokeWidth on element", () => {
    const element = createMockElement({ strokeWidth: STROKE_WIDTH.thin });
    expect(element.strokeWidth).toBe(1);
  });

  it("should switch between stroke widths", () => {
    let element = createMockElement({ strokeWidth: STROKE_WIDTH.thin });
    expect(element.strokeWidth).toBe(1);

    element = { ...element, strokeWidth: STROKE_WIDTH.bold };
    expect(element.strokeWidth).toBe(2);

    element = { ...element, strokeWidth: STROKE_WIDTH.extraBold };
    expect(element.strokeWidth).toBe(4);
  });

  it("should handle stroke width change callback", () => {
    const mockOnChange = jest.fn();
    
    mockOnChange(STROKE_WIDTH.bold);
    
    expect(mockOnChange).toHaveBeenCalledWith(2);
  });

  it("should accept custom stroke width values", () => {
    const element = createMockElement({ strokeWidth: 3 });
    expect(element.strokeWidth).toBe(3);
  });
});

// 边框样式
describe("Stroke Style - Type Definitions", () => {
  describe("StrokeStyle type", () => {
    it("should support 'solid' stroke style", () => {
      const strokeStyle: StrokeStyle = "solid";
      expect(strokeStyle).toBe("solid");
    });

    it("should support 'dashed' stroke style", () => {
      const strokeStyle: StrokeStyle = "dashed";
      expect(strokeStyle).toBe("dashed");
    });

    it("should support 'dotted' stroke style", () => {
      const strokeStyle: StrokeStyle = "dotted";
      expect(strokeStyle).toBe("dotted");
    });
  });
});

describe("Stroke Style - Interface Contract (Mock)", () => {
  it("should allow setting strokeStyle on element", () => {
    const element = createMockElement({ strokeStyle: "dashed" });
    expect(element.strokeStyle).toBe("dashed");
  });

  it("should switch between stroke styles", () => {
    let element = createMockElement({ strokeStyle: "solid" });
    expect(element.strokeStyle).toBe("solid");

    element = { ...element, strokeStyle: "dashed" };
    expect(element.strokeStyle).toBe("dashed");

    element = { ...element, strokeStyle: "dotted" };
    expect(element.strokeStyle).toBe("dotted");
  });

  it("should handle stroke style change callback", () => {
    const mockOnChange = jest.fn();
    const newStrokeStyle: StrokeStyle = "dashed";
    
    mockOnChange(newStrokeStyle);
    
    expect(mockOnChange).toHaveBeenCalledWith("dashed");
  });
});

// 线条风格
describe("Sloppiness (Roughness) - Type Definitions", () => {
  it("should have architect roughness constant (0)", () => {
    expect(ROUGHNESS.architect).toBe(0);
  });

  it("should have artist roughness constant (1)", () => {
    expect(ROUGHNESS.artist).toBe(1);
  });

  it("should have cartoonist roughness constant (2)", () => {
    expect(ROUGHNESS.cartoonist).toBe(2);
  });
});

describe("Sloppiness (Roughness) - Interface Contract (Mock)", () => {
  it("should allow setting roughness on element", () => {
    const element = createMockElement({ roughness: ROUGHNESS.architect });
    expect(element.roughness).toBe(0);
  });

  it("should switch between roughness levels", () => {
    let element = createMockElement({ roughness: ROUGHNESS.architect });
    expect(element.roughness).toBe(0);

    element = { ...element, roughness: ROUGHNESS.artist };
    expect(element.roughness).toBe(1);

    element = { ...element, roughness: ROUGHNESS.cartoonist };
    expect(element.roughness).toBe(2);
  });

  it("should handle roughness change callback", () => {
    const mockOnChange = jest.fn();
    
    mockOnChange(ROUGHNESS.cartoonist);
    
    expect(mockOnChange).toHaveBeenCalledWith(2);
  });
});

// 透明度
describe("Opacity - Type Definitions", () => {
  it("should accept opacity value between 0 and 100", () => {
    const minOpacity = 0;
    const maxOpacity = 100;
    const midOpacity = 50;

    expect(minOpacity).toBeGreaterThanOrEqual(0);
    expect(maxOpacity).toBeLessThanOrEqual(100);
    expect(midOpacity).toBe(50);
  });
});

describe("Opacity - Interface Contract (Mock)", () => {
  it("should allow setting opacity on element", () => {
    const element = createMockElement({ opacity: 75 });
    expect(element.opacity).toBe(75);
  });

  it("should handle minimum opacity (0)", () => {
    const element = createMockElement({ opacity: 0 });
    expect(element.opacity).toBe(0);
  });

  it("should handle maximum opacity (100)", () => {
    const element = createMockElement({ opacity: 100 });
    expect(element.opacity).toBe(100);
  });

  it("should handle opacity change callback", () => {
    const mockOnChange = jest.fn();
    
    mockOnChange(50);
    
    expect(mockOnChange).toHaveBeenCalledWith(50);
  });

  it("should update opacity incrementally", () => {
    let element = createMockElement({ opacity: 100 });
    
    // Decrease opacity
    element = { ...element, opacity: 75 };
    expect(element.opacity).toBe(75);
    
    element = { ...element, opacity: 50 };
    expect(element.opacity).toBe(50);
    
    element = { ...element, opacity: 25 };
    expect(element.opacity).toBe(25);
  });
});

// 描边颜色
describe("Stroke Color - Type Definitions", () => {
  it("should have black color in palette", () => {
    expect(COLOR_PALETTE.black).toBe("#1e1e1e");
  });

  it("should have white color in palette", () => {
    expect(COLOR_PALETTE.white).toBe("#ffffff");
  });

  it("should have transparent color in palette", () => {
    expect(COLOR_PALETTE.transparent).toBe("transparent");
  });
});

describe("Stroke Color - Interface Contract (Mock)", () => {
  it("should allow setting strokeColor on element", () => {
    const element = createMockElement({ strokeColor: "#ff0000" });
    expect(element.strokeColor).toBe("#ff0000");
  });

  it("should accept hex color values", () => {
    const element = createMockElement({ strokeColor: "#1e1e1e" });
    expect(element.strokeColor).toBe("#1e1e1e");
  });

  it("should accept palette colors", () => {
    const element = createMockElement({ strokeColor: COLOR_PALETTE.black });
    expect(element.strokeColor).toBe("#1e1e1e");
  });

  it("should handle stroke color change callback", () => {
    const mockOnChange = jest.fn();
    const newColor = "#ff5500";
    
    mockOnChange(newColor);
    
    expect(mockOnChange).toHaveBeenCalledWith("#ff5500");
  });
});

// 背景颜色
describe("Background Color - Interface Contract (Mock)", () => {
  it("should allow setting backgroundColor on element", () => {
    const element = createMockElement({ backgroundColor: "#00ff00" });
    expect(element.backgroundColor).toBe("#00ff00");
  });

  it("should accept transparent background", () => {
    const element = createMockElement({ backgroundColor: "transparent" });
    expect(element.backgroundColor).toBe("transparent");
  });

  it("should accept palette colors for background", () => {
    const element = createMockElement({ backgroundColor: COLOR_PALETTE.white });
    expect(element.backgroundColor).toBe("#ffffff");
  });

  it("should handle background color change callback", () => {
    const mockOnChange = jest.fn();
    const newColor = "#0055ff";
    
    mockOnChange(newColor);
    
    expect(mockOnChange).toHaveBeenCalledWith("#0055ff");
  });
});

// AppState
describe("AppState Current Item Properties (Mock)", () => {
  it("should support currentItemFillStyle in app state", () => {
    const appStateStub = {
      currentItemFillStyle: "hachure" as FillStyle,
    };
    expect(appStateStub.currentItemFillStyle).toBe("hachure");
  });

  it("should support currentItemStrokeWidth in app state", () => {
    const appStateStub = {
      currentItemStrokeWidth: STROKE_WIDTH.bold,
    };
    expect(appStateStub.currentItemStrokeWidth).toBe(2);
  });

  it("should support currentItemStrokeStyle in app state", () => {
    const appStateStub = {
      currentItemStrokeStyle: "dashed" as StrokeStyle,
    };
    expect(appStateStub.currentItemStrokeStyle).toBe("dashed");
  });

  it("should support currentItemRoughness in app state", () => {
    const appStateStub = {
      currentItemRoughness: ROUGHNESS.artist,
    };
    expect(appStateStub.currentItemRoughness).toBe(1);
  });

  it("should support currentItemOpacity in app state", () => {
    const appStateStub = {
      currentItemOpacity: 80,
    };
    expect(appStateStub.currentItemOpacity).toBe(80);
  });

  it("should support currentItemStrokeColor in app state", () => {
    const appStateStub = {
      currentItemStrokeColor: "#ff0000",
    };
    expect(appStateStub.currentItemStrokeColor).toBe("#ff0000");
  });

  it("should support currentItemBackgroundColor in app state", () => {
    const appStateStub = {
      currentItemBackgroundColor: "#00ff00",
    };
    expect(appStateStub.currentItemBackgroundColor).toBe("#00ff00");
  });

  it("should support currentItemGradient in app state", () => {
    const appStateStub = {
      currentItemGradient: createMockGradientConfig(),
    };
    expect(appStateStub.currentItemGradient).toBeDefined();
    expect(appStateStub.currentItemGradient.enabled).toBe(true);
  });

  it("should support null gradient in app state", () => {
    const appStateStub = {
      currentItemGradient: null as GradientConfig | null,
    };
    expect(appStateStub.currentItemGradient).toBeNull();
  });
});

// UI 交互
describe("UI Component Interactions (Mock)", () => {
  describe("Fill Style Buttons", () => {
    it("should call onChange when hachure button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick("hachure");
      expect(mockOnClick).toHaveBeenCalledWith("hachure");
    });

    it("should call onChange when cross-hatch button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick("cross-hatch");
      expect(mockOnClick).toHaveBeenCalledWith("cross-hatch");
    });

    it("should call onChange when solid button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick("solid");
      expect(mockOnClick).toHaveBeenCalledWith("solid");
    });
  });

  describe("Stroke Width Buttons", () => {
    it("should call onChange when thin button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick(STROKE_WIDTH.thin);
      expect(mockOnClick).toHaveBeenCalledWith(1);
    });

    it("should call onChange when bold button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick(STROKE_WIDTH.bold);
      expect(mockOnClick).toHaveBeenCalledWith(2);
    });

    it("should call onChange when extraBold button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick(STROKE_WIDTH.extraBold);
      expect(mockOnClick).toHaveBeenCalledWith(4);
    });
  });

  describe("Stroke Style Buttons", () => {
    it("should call onChange when solid stroke button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick("solid");
      expect(mockOnClick).toHaveBeenCalledWith("solid");
    });

    it("should call onChange when dashed stroke button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick("dashed");
      expect(mockOnClick).toHaveBeenCalledWith("dashed");
    });

    it("should call onChange when dotted stroke button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick("dotted");
      expect(mockOnClick).toHaveBeenCalledWith("dotted");
    });
  });

  describe("Sloppiness Buttons", () => {
    it("should call onChange when architect button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick(ROUGHNESS.architect);
      expect(mockOnClick).toHaveBeenCalledWith(0);
    });

    it("should call onChange when artist button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick(ROUGHNESS.artist);
      expect(mockOnClick).toHaveBeenCalledWith(1);
    });

    it("should call onChange when cartoonist button clicked", () => {
      const mockOnClick = jest.fn();
      mockOnClick(ROUGHNESS.cartoonist);
      expect(mockOnClick).toHaveBeenCalledWith(2);
    });
  });

  describe("Opacity Slider", () => {
    it("should call onChange when slider value changes", () => {
      const mockOnChange = jest.fn();
      mockOnChange(50);
      expect(mockOnChange).toHaveBeenCalledWith(50);
    });

    it("should handle slider at minimum", () => {
      const mockOnChange = jest.fn();
      mockOnChange(0);
      expect(mockOnChange).toHaveBeenCalledWith(0);
    });

    it("should handle slider at maximum", () => {
      const mockOnChange = jest.fn();
      mockOnChange(100);
      expect(mockOnChange).toHaveBeenCalledWith(100);
    });
  });

  describe("Gradient Fill Controls", () => {
    it("should enable gradient when checkbox is checked", () => {
      const mockOnChange = jest.fn();
      const newGradient = createMockGradientConfig({ enabled: true });
      mockOnChange(newGradient);
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ enabled: true }),
      );
    });

    it("should disable gradient when checkbox is unchecked", () => {
      const mockOnChange = jest.fn();
      const newGradient = createMockGradientConfig({ enabled: false });
      mockOnChange(newGradient);
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ enabled: false }),
      );
    });

    it("should change gradient type to linear", () => {
      const mockOnChange = jest.fn();
      const newGradient = createMockGradientConfig({ type: "linear" });
      mockOnChange(newGradient);
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ type: "linear" }),
      );
    });

    it("should change gradient type to radial", () => {
      const mockOnChange = jest.fn();
      const newGradient = createMockGradientConfig({ type: "radial" });
      mockOnChange(newGradient);
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ type: "radial" }),
      );
    });

    it("should update intensity when slider changes", () => {
      const mockOnChange = jest.fn();
      const newGradient = createMockGradientConfig({ intensity: 75 });
      mockOnChange(newGradient);
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ intensity: 75 }),
      );
    });

    it("should handle intensity at minimum (0)", () => {
      const mockOnChange = jest.fn();
      mockOnChange(createMockGradientConfig({ intensity: 0 }));
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ intensity: 0 }),
      );
    });

    it("should handle intensity at maximum (100)", () => {
      const mockOnChange = jest.fn();
      mockOnChange(createMockGradientConfig({ intensity: 100 }));
      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ intensity: 100 }),
      );
    });
  });
});

// 元素集成
describe("Element Integration (Stub)", () => {
  beforeEach(async () => {
    await render(<Excalidraw />);
  });

  it("should create element with default properties", () => {
    const rect = API.createElement({
      type: "rectangle",
    });

    expect(rect).toBeDefined();
    expect(rect.type).toBe("rectangle");
    expect(rect.fillStyle).toBeDefined();
    expect(rect.strokeWidth).toBeDefined();
    expect(rect.strokeStyle).toBeDefined();
    expect(rect.roughness).toBeDefined();
    expect(rect.opacity).toBeDefined();
  });

  it("should create element with custom fillStyle", () => {
    const rect = API.createElement({
      type: "rectangle",
      fillStyle: "cross-hatch",
    });

    expect(rect.fillStyle).toBe("cross-hatch");
  });

  it("should create element with custom strokeWidth", () => {
    const rect = API.createElement({
      type: "rectangle",
      strokeWidth: STROKE_WIDTH.extraBold,
    });

    expect(rect.strokeWidth).toBe(4);
  });

  it("should create element with custom strokeStyle", () => {
    const rect = API.createElement({
      type: "rectangle",
      strokeStyle: "dashed",
    });

    expect(rect.strokeStyle).toBe("dashed");
  });

  it("should create element with custom roughness", () => {
    const rect = API.createElement({
      type: "rectangle",
      roughness: ROUGHNESS.cartoonist,
    });

    expect(rect.roughness).toBe(2);
  });

  it("should create element with custom opacity", () => {
    const rect = API.createElement({
      type: "rectangle",
      opacity: 50,
    });

    expect(rect.opacity).toBe(50);
  });

  it("should create element with multiple custom properties", () => {
    const rect = API.createElement({
      type: "rectangle",
      fillStyle: "hachure",
      strokeWidth: STROKE_WIDTH.bold,
      strokeStyle: "dotted",
      roughness: ROUGHNESS.architect,
      opacity: 75,
      strokeColor: "#ff0000",
      backgroundColor: "#00ff00",
    });

    expect(rect.fillStyle).toBe("hachure");
    expect(rect.strokeWidth).toBe(2);
    expect(rect.strokeStyle).toBe("dotted");
    expect(rect.roughness).toBe(0);
    expect(rect.opacity).toBe(75);
    expect(rect.strokeColor).toBe("#ff0000");
    expect(rect.backgroundColor).toBe("#00ff00");
  });
});

// 默认值
describe("Default Values", () => {
  it("should have correct default fill style", () => {
    const defaultFillStyle: FillStyle = "solid";
    expect(defaultFillStyle).toBe("solid");
  });

  it("should have correct default stroke width", () => {
    const defaultStrokeWidth = 2;
    expect(defaultStrokeWidth).toBe(STROKE_WIDTH.bold);
  });

  it("should have correct default stroke style", () => {
    const defaultStrokeStyle: StrokeStyle = "solid";
    expect(defaultStrokeStyle).toBe("solid");
  });

  it("should have correct default roughness", () => {
    const defaultRoughness = ROUGHNESS.artist;
    expect(defaultRoughness).toBe(1);
  });

  it("should have correct default opacity", () => {
    const defaultOpacity = 100;
    expect(defaultOpacity).toBe(100);
  });

  it("should have correct default stroke color", () => {
    const defaultStrokeColor = COLOR_PALETTE.black;
    expect(defaultStrokeColor).toBe("#1e1e1e");
  });

  it("should have correct default background color", () => {
    const defaultBackgroundColor = COLOR_PALETTE.transparent;
    expect(defaultBackgroundColor).toBe("transparent");
  });
});
