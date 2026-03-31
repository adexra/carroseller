declare module 'dom-to-image-more' {
  interface Options {
    quality?: number
    width?: number
    height?: number
    scale?: number
    style?: Partial<CSSStyleDeclaration>
    bgcolor?: string
    filter?: (node: Node) => boolean
  }
  const domtoimage: {
    toJpeg(node: Node, options?: Options): Promise<string>
    toPng(node: Node, options?: Options): Promise<string>
    toBlob(node: Node, options?: Options): Promise<Blob>
    toSvg(node: Node, options?: Options): Promise<string>
  }
  export default domtoimage
}
