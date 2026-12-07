import { AbsoluteFill } from "remotion";

export const HelmetPreview = () => {
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: 96,
        backgroundColor: "#102438",
        color: "#f5f8fc",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
      }}
    >
      <h1 style={{ margin: 0, fontSize: 76, lineHeight: 1.12 }}>
        Chiếc mũ bảo hiểm bảo vệ đầu chúng ta như thế nào?
      </h1>
    </AbsoluteFill>
  );
};
