import { Container, Text } from 'pixi.js';
import ChipScroller from './ChipScroller.js';
import FolderChipDetails from './FolderChipDetails.js';
import ChipInv from 'eguze-engine/chips/ChipInv.js';

export default class FolderBuilder {
  constructor(gameManager, layer) {
    this.gameManager = gameManager;

    this.container = new Container();
    layer.addChild(this.container);

    this.folderScroller = new ChipScroller(this.container, {
      x: 20,
      y: 20,
      height: 500,
      headerText: 'Folder',
      onHighlight: chip => {
        this.details.showChip(chip);
      },
    });

    this.extraScroller = new ChipScroller(this.container, {
      x: 280,
      y: 20,
      height: 500,
      allowAmount: true,
      headerText: 'Extra',
      onHighlight: chip => {
        this.details.showChip(chip);
      },
    });

    this.details = new FolderChipDetails(this.container, {
      x: 540,
      y: 20,
    });

    this.doneText = new Text('Sort [P] Done [O]', {
      fontSize: 20,
      fill: 'white',
      stroke: 'black',
      strokeThickness: 3,
    });
    this.doneText.position.set(480, 520);
    this.container.addChild(this.doneText);

    this.container.visible = false;
  }

  showRandomFolder() {
    const folder = new ChipInv();
    folder.generateRandomInv();
    const extras = new ChipInv();
    extras.generateRandomInv(100);

    this.showFolder(folder, extras);
  }

  showFolder(folder, extras) {
    this.folder = folder;
    this.extras = extras;
    this.folderScroller.showInv(folder);

    this.extraScroller.showInv(extras);

    this.extraScroller.unFocus();

    this.state = 'folder';

    this.selectedFolderInd = -1;

    this.container.visible = true;
  }

  swap(folderInd, extraInd) {
    const extraChip = this.extraScroller.getChip(extraInd);
    const folderChip = this.folderScroller.getChip(folderInd);
    this.extras.addChip(folderChip.chipBaseId, folderChip.code);
    this.folder.swapChip(folderInd, extraChip);
    this.extras.removeChip(extraChip.chipBaseId, extraChip.code);

    this.folderScroller.refresh(this.folder);
    this.extraScroller.refresh(this.extras);
  }

  logicStep() {
    if (this.gameManager.gameKeys.controls.moveUp.pressed) {
      switch (this.state) {
        case 'folder':
          this.folderScroller.moveUp();
          break;
        case 'extra':
          this.extraScroller.moveUp();
          break;
      }
    }

    if (this.gameManager.gameKeys.controls.moveDown.pressed) {
      switch (this.state) {
        case 'folder':
          this.folderScroller.moveDown();
          break;
        case 'extra':
          this.extraScroller.moveDown();
          break;
      }
    }

    if (this.gameManager.gameKeys.controls.moveLeft.pressed) {
      switch (this.state) {
        case 'folder':
          this.folderScroller.moveUp(5);
          break;
        case 'extra':
          this.extraScroller.moveUp(5);
          break;
      }
    }

    if (this.gameManager.gameKeys.controls.moveRight.pressed) {
      switch (this.state) {
        case 'folder':
          this.folderScroller.moveDown(5);
          break;
        case 'extra':
          this.extraScroller.moveDown(5);
          break;
      }
    }

    if (this.gameManager.gameKeys.controls.useChip.pressed) {
      switch (this.state) {
        case 'folder':
          this.state = 'extra';
          this.selectedFolderInd = this.folderScroller.highlightChipIndex;
          this.extraScroller.focus();
          break;
        case 'extra':
          this.swap(
            this.selectedFolderInd,
            this.extraScroller.highlightChipIndex,
          );
          this.folderScroller.focus();
          this.extraScroller.unFocus();
          this.state = 'folder';

          break;
      }
    }

    if (this.gameManager.gameKeys.controls.custom.pressed) {
      switch (this.state) {
        case 'folder':
          this.folder.sort();
          this.folderScroller.refresh();
          break;
        case 'extra':
          this.extras.sort();
          this.extraScroller.refresh();
          break;
      }
    }

    if (this.gameManager.gameKeys.controls.start.pressed) {
      this.gameManager.folderDone();
    }

    this.folderScroller.logicStep();
    this.extraScroller.logicStep();
  }

  hide() {
    this.container.visible = false;
  }
}
