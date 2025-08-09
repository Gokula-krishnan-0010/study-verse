import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas as FabricCanvas, Circle, Rect, FabricText, Point, PencilBrush } from "fabric";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { 
  Pencil, 
  Square, 
  Circle as CircleIcon,
  Type,
  Eraser,
  Undo,
  Save,
  Download,
  Palette,
  Grid3X3,
  MousePointer,
  RotateCcw,
  Users
} from "lucide-react";

type Tool = "select" | "pen" | "rectangle" | "circle" | "text" | "eraser";

const themes = {
  quantum: { bg: "#0a0a0a", accent: "#8b5cf6", grid: "#333" },
  neon: { bg: "#000012", accent: "#00ff88", grid: "#001122" },
  space: { bg: "#0c0c1a", accent: "#ff6b6b", grid: "#1a1a2e" },
  ocean: { bg: "#001a2e", accent: "#00bcd4", grid: "#003d5c" },
  sunset: { bg: "#1a0a00", accent: "#ff9500", grid: "#331a00" }
};

export const QuantumWhiteboard = ({ roomId = "default" }: { roomId?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [currentTool, setCurrentTool] = useState<Tool>("pen");
  const [brushColor, setBrushColor] = useState("#8b5cf6");
  const [brushSize, setBrushSize] = useState(3);
  const [currentTheme, setCurrentTheme] = useState<keyof typeof themes>("quantum");
  const [zoom, setZoom] = useState(1);
  const [gridEnabled, setGridEnabled] = useState(true);

  // Simple grid background renderer - keeping it simple for now
  const addGridBackground = useCallback((canvas: FabricCanvas) => {
    try {
      // Just set background color for now - grid pattern can be added later
      canvas.backgroundColor = themes[currentTheme].bg;
      canvas.renderAll();
    } catch (error) {
      console.warn('Grid rendering error:', error);
    }
  }, [currentTheme]);

  // Initialize canvas immediately
  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      console.log('🚀 Initializing Quantum Whiteboard...');

      const canvas = new FabricCanvas(canvasRef.current, {
        width: 1200,
        height: 800,
        backgroundColor: themes[currentTheme].bg,
        selection: currentTool === "select",
        isDrawingMode: currentTool === "pen",
        enableRetinaScaling: true,
        imageSmoothingEnabled: true,
      });

      // Initialize brush properly
      if (currentTool === "pen") {
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new PencilBrush(canvas);
        canvas.freeDrawingBrush.color = brushColor;
        canvas.freeDrawingBrush.width = brushSize;
      }

      // Add zoom functionality
      canvas.on('mouse:wheel', (opt) => {
        try {
          const delta = opt.e.deltaY;
          let zoomLevel = canvas.getZoom();
          zoomLevel *= 0.999 ** delta;
          if (zoomLevel > 20) zoomLevel = 20;
          if (zoomLevel < 0.01) zoomLevel = 0.01;
          
          const pointer = canvas.getPointer(opt.e);
          canvas.zoomToPoint(pointer, zoomLevel);
          setZoom(zoomLevel);
          opt.e.preventDefault();
          opt.e.stopPropagation();
        } catch (error) {
          console.warn('Zoom error:', error);
        }
      });

      setFabricCanvas(canvas);
      console.log('✅ Quantum Whiteboard initialized!');
      toast.success("🎉 Quantum Whiteboard Ready!");

      return () => {
        canvas.dispose();
      };
    } catch (error) {
      console.error('Initialization error:', error);
      toast.error("Failed to initialize whiteboard");
    }
  }, [currentTheme, currentTool, brushColor, brushSize]);

  // Update grid when enabled/disabled
  useEffect(() => {
    if (fabricCanvas && gridEnabled) {
      addGridBackground(fabricCanvas);
    }
  }, [fabricCanvas, gridEnabled, addGridBackground]);

  // Tool switching
  const switchTool = useCallback((tool: Tool) => {
    if (!fabricCanvas) return;

    try {
      setCurrentTool(tool);
      
      switch (tool) {
        case "pen":
          fabricCanvas.isDrawingMode = true;
          fabricCanvas.selection = false;
          if (!fabricCanvas.freeDrawingBrush) {
            fabricCanvas.freeDrawingBrush = new PencilBrush(fabricCanvas);
          }
          fabricCanvas.freeDrawingBrush.color = brushColor;
          fabricCanvas.freeDrawingBrush.width = brushSize;
          break;
        
        case "eraser":
          fabricCanvas.isDrawingMode = true;
          fabricCanvas.selection = false;
          if (!fabricCanvas.freeDrawingBrush) {
            fabricCanvas.freeDrawingBrush = new PencilBrush(fabricCanvas);
          }
          fabricCanvas.freeDrawingBrush.color = themes[currentTheme].bg;
          fabricCanvas.freeDrawingBrush.width = brushSize * 2;
          break;
        
        default:
          fabricCanvas.isDrawingMode = false;
          fabricCanvas.selection = tool === "select";
          break;
      }

      toast(`🔧 ${tool.charAt(0).toUpperCase() + tool.slice(1)} tool selected`);
    } catch (error) {
      console.error('Tool switch error:', error);
    }
  }, [fabricCanvas, brushColor, brushSize, currentTheme]);

  // Update brush properties when they change
  useEffect(() => {
    if (fabricCanvas?.freeDrawingBrush && (currentTool === "pen" || currentTool === "eraser")) {
      fabricCanvas.freeDrawingBrush.color = currentTool === "eraser" ? themes[currentTheme].bg : brushColor;
      fabricCanvas.freeDrawingBrush.width = currentTool === "eraser" ? brushSize * 2 : brushSize;
    }
  }, [fabricCanvas, brushColor, brushSize, currentTool, currentTheme]);

  // Shape creation
  const createShape = useCallback((type: "rectangle" | "circle") => {
    if (!fabricCanvas) return;

    try {
      const centerX = fabricCanvas.getWidth() / 2;
      const centerY = fabricCanvas.getHeight() / 2;

      let shape;
      if (type === "rectangle") {
        shape = new Rect({
          left: centerX - 50,
          top: centerY - 50,
          fill: "transparent",
          stroke: brushColor,
          strokeWidth: brushSize,
          width: 100,
          height: 100,
          rx: 10,
        });
      } else {
        shape = new Circle({
          left: centerX - 50,
          top: centerY - 50,
          fill: "transparent",
          stroke: brushColor,
          strokeWidth: brushSize,
          radius: 50,
        });
      }

      fabricCanvas.add(shape);
      fabricCanvas.setActiveObject(shape);
      fabricCanvas.renderAll();
      
      toast.success(`✨ ${type} created!`);
    } catch (error) {
      console.error('Shape creation error:', error);
    }
  }, [fabricCanvas, brushColor, brushSize]);

  // Text creation
  const createText = useCallback(() => {
    if (!fabricCanvas) return;

    try {
      const text = new FabricText("Type here", {
        left: fabricCanvas.getWidth() / 2 - 50,
        top: fabricCanvas.getHeight() / 2,
        fill: brushColor,
        fontSize: 24,
        fontFamily: "Inter, sans-serif",
      });

      fabricCanvas.add(text);
      fabricCanvas.setActiveObject(text);
      fabricCanvas.renderAll();
      
      toast.success("📝 Text added!");
    } catch (error) {
      console.error('Text creation error:', error);
    }
  }, [fabricCanvas, brushColor]);

  // Canvas utilities
  const clearCanvas = useCallback(() => {
    if (!fabricCanvas) return;
    
    try {
      fabricCanvas.clear();
      fabricCanvas.backgroundColor = themes[currentTheme].bg;
      if (gridEnabled) {
        addGridBackground(fabricCanvas);
      }
      fabricCanvas.renderAll();
      toast.success("🧹 Canvas cleared!");
    } catch (error) {
      console.error('Clear error:', error);
    }
  }, [fabricCanvas, currentTheme, gridEnabled, addGridBackground]);

  const downloadCanvas = useCallback(() => {
    if (!fabricCanvas) return;
    
    try {
      const dataURL = fabricCanvas.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: 2
      });
      
      const link = document.createElement('a');
      link.download = `quantum-whiteboard-${Date.now()}.png`;
      link.href = dataURL;
      link.click();
      
      toast.success("📥 Canvas downloaded!");
    } catch (error) {
      console.error('Download error:', error);
    }
  }, [fabricCanvas]);

  const undo = useCallback(() => {
    if (!fabricCanvas) return;
    
    try {
      const objects = fabricCanvas.getObjects();
      if (objects.length > 0) {
        fabricCanvas.remove(objects[objects.length - 1]);
        fabricCanvas.renderAll();
        toast("↶ Undone!");
      }
    } catch (error) {
      console.error('Undo error:', error);
    }
  }, [fabricCanvas]);

  // Theme switching
  const switchTheme = useCallback((theme: keyof typeof themes) => {
    if (!fabricCanvas) return;
    
    try {
      setCurrentTheme(theme);
      fabricCanvas.backgroundColor = themes[theme].bg;
      fabricCanvas.renderAll();
      toast.success(`🎨 Switched to ${theme} theme!`);
    } catch (error) {
      console.error('Theme switch error:', error);
    }
  }, [fabricCanvas]);

  return (
    <div className="quantum-whiteboard w-full h-full flex flex-col bg-gradient-to-br from-background via-accent/5 to-primary/10">
      {/* Top Toolbar */}
      <Card className="m-4 p-4 bg-card/80 backdrop-blur-sm border-primary/20">
        <div className="flex flex-wrap items-center gap-4">
          {/* Core Tools */}
          <div className="flex items-center gap-2">
            <Button
              variant={currentTool === "select" ? "default" : "outline"}
              size="sm"
              onClick={() => switchTool("select")}
              className="gap-2"
            >
              <MousePointer className="h-4 w-4" />
              Select
            </Button>
            <Button
              variant={currentTool === "pen" ? "default" : "outline"}
              size="sm"
              onClick={() => switchTool("pen")}
              className="gap-2"
            >
              <Pencil className="h-4 w-4" />
              Pen
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => createShape("rectangle")}
              className="gap-2"
            >
              <Square className="h-4 w-4" />
              Rectangle
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => createShape("circle")}
              className="gap-2"
            >
              <CircleIcon className="h-4 w-4" />
              Circle
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={createText}
              className="gap-2"
            >
              <Type className="h-4 w-4" />
              Text
            </Button>
            <Button
              variant={currentTool === "eraser" ? "default" : "outline"}
              size="sm"
              onClick={() => switchTool("eraser")}
              className="gap-2"
            >
              <Eraser className="h-4 w-4" />
              Eraser
            </Button>
          </div>

          <div className="h-6 w-px bg-border" />

          {/* Brush Controls */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Color:</label>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-8 h-8 rounded border border-border"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Size:</label>
              <Slider
                value={[brushSize]}
                onValueChange={(value) => setBrushSize(value[0])}
                max={50}
                min={1}
                step={1}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground w-8">{brushSize}px</span>
            </div>
          </div>

          <div className="h-6 w-px bg-border" />

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={undo}>
              <Undo className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={clearCanvas}>
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={downloadCanvas}>
              <Download className="h-4 w-4" />
            </Button>
          </div>

          <div className="h-6 w-px bg-border" />

          {/* Theme Selector */}
          <Select value={currentTheme} onValueChange={(value: keyof typeof themes) => switchTheme(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(themes).map((theme) => (
                <SelectItem key={theme} value={theme}>
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Grid Toggle */}
          <div className="flex items-center gap-2">
            <Switch
              checked={gridEnabled}
              onCheckedChange={setGridEnabled}
            />
            <Grid3X3 className="h-4 w-4" />
          </div>

          {/* Status */}
          <Badge variant="outline">
            <Users className="h-3 w-3 mr-1" />
            Room: {roomId}
          </Badge>
        </div>
      </Card>

      {/* Main Canvas Area */}
      <div className="flex-1 mx-4 mb-4">
        <Card className="h-full bg-card/50 backdrop-blur-sm border-primary/20 overflow-hidden">
          <div className="relative w-full h-full">
            <canvas
              ref={canvasRef}
              className="block w-full h-full rounded-lg"
              style={{ backgroundColor: themes[currentTheme].bg }}
            />
            
            {/* Zoom indicator */}
            <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full border">
              <span className="text-sm font-medium">{Math.round(zoom * 100)}%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};