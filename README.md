# KK Snap & Lepak

## 更新原 GitHub Pages 站点

1. 解压网站 ZIP。先备份 KKSuperLepakMascotShowcase 原仓库，尤其是原 index.html。
2. 打开原仓库，在 Settings → Pages 核实当前发布分支和目录。若为分支发布，在原 index.html 所在发布目录使用 Add file → Upload files。上传解压后的全部文件，保持 index.html 与 app.js、showcase.html、字体、图片和 WAV 同级。不要只上传 ZIP 或在外面多套一层目录。若仓库使用 Actions 发布，把这些文件放到工作流实际发布的静态目录中。
3. 检查变更后提交到原发布分支。保持仓库名、原域名及 Pages 地址不变，等部署成功后再用展板二维码实扫。原入口应为 https://imaftdx.github.io/KKSuperLepakMascotShowcase/ 。原人物展示页由 Meet Kent & Kate 进入。
4. 在 Safari 或 Chrome 正常浏览器内用 HTTPS 打开并允许相机。不要双击 HTML 进行拍照测试，file 协议可能阻止相机或相纸导出。电脑可在解压目录执行 python -m http.server 8000，再访问 http://localhost:8000/ 。
5. 测试 Use camera、Upload photo、拍四张、重拍、换色、Save PNG。若内置浏览器无法使用相机或分享，请在系统浏览器打开。Share 依赖系统支持，可改用 Save PNG。

## 操作

- 点击快门。One at a time 逐张拍，All four 连拍。可取消 3s timer，或拍摄时按数字跳过。点击已拍缩略图再按快门即可只重拍该张。
- 相机及照片模式默认把两人移向左右。照片按中心裁成横幅，请将人脸放在中央。Just me 隐藏吉祥物。点选人物或贴纸后可拖动、缩放和翻转。Recenter 恢复人物默认位置。选纯色背景或 Clear photo 会关闭相机。
- Edit / retake 返回后可选 Red & white 或 Green & white、写留言及每张说明，再按 View photostrip。相纸为 1200 × 3600 PNG。重置前请保存。关闭页面或 Start over 会清空内存中的照片。网站不上传照片。
- 如需回滚，恢复备份的原首页和相关文件。

## 合影版 v5

默认 With friends。虚线提供 1、2、3 人位置参考，可关掉，不会写入相片。启用相机或上传会自动隐藏参考线，如需显示可再次选择。Photo position 可调照片裁切位置。Clear photo 恢复吉祥物模式。
Arrange each frame 中按 01 至 04 可在拍摄前分别设置角色动作、大小、方向和位置。Recenter 还原当前格的布局。拍摄仍按 01 至 04 顺序，重拍用快门旁的已拍缩略图。设置仅在当前页面保留，刷新或 Start over 后恢复默认。
