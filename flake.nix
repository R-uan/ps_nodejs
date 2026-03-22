{
  description = "Node.js dev shell";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = {
    self,
    nixpkgs,
    flake-utils,
  }:
    flake-utils.lib.eachDefaultSystem (system: let
      pkgs = import nixpkgs {inherit system;};
    in {
      devShells.default = pkgs.mkShell {
        buildInputs = with pkgs; [
          nodejs_20
          prettier
          vscode-css-languageserver
          typescript-language-server
          nodePackages.vscode-langservers-extracted
        ];

        shellHook = ''
          echo "Node $(node -v) ready. Try not to break anything."
        '';
      };
    });
}
