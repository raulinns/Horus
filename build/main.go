// Command build reads a Horus-Content directory and writes the static files the viewer loads:
// manifest.json, notes/<id>.<hash>.json, search-index.json, demos/ and small assets with hashed names.
package main

import (
	"flag"
	"fmt"
	"io"
	"os"
)

type options struct {
	content, out, base, repo, ref string
	maxAsset                      int64
	// written holds every hashed file of this run; anything else in the output is stale.
	written map[string]bool
}

func main() {
	if err := run(os.Args[1:], os.Stderr); err != nil {
		fmt.Fprintln(os.Stderr, "build failed:", err)
		os.Exit(1)
	}
}

func run(args []string, stderr io.Writer) error {
	var o options
	flags := flag.NewFlagSet("build", flag.ContinueOnError)
	flags.SetOutput(stderr)
	flags.StringVar(&o.base, "base", "/content", "URL prefix of the output as served (used in demo and asset URLs)")
	flags.StringVar(&o.repo, "repo", "raulinns/Horus-Content", "GitHub repository that holds the sources")
	flags.StringVar(&o.ref, "ref", "main", "branch or tag used in source URLs")
	flags.Int64Var(&o.maxAsset, "max-asset", 512*1024, "largest image copied into the output, in bytes")
	flags.Usage = func() { fmt.Fprintln(stderr, "usage: build [flags] <content-dir> <out-dir>"); flags.PrintDefaults() }
	if err := flags.Parse(args); err != nil {
		return err
	}
	if flags.NArg() != 2 {
		flags.Usage()
		return fmt.Errorf("expected <content-dir> and <out-dir>")
	}
	o.content, o.out = flags.Arg(0), flags.Arg(1)
	if info, err := os.Stat(o.content); err != nil || !info.IsDir() {
		return fmt.Errorf("content directory %q not found", o.content)
	}
	return build(o, stderr)
}
