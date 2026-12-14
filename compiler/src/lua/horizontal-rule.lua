function HorizontalRule()
    if FORMAT ~= "docx" then
        return nil
    end

    return pandoc.RawBlock("openxml", [[
        <w:p>
            <w:pPr>
                <w:pBdr>
                    <w:bottom
                        w:val="single"
                        w:sz="4"
                        w:space="1"
                        w:color="auto"/>
                </w:pBdr>
                <w:spacing w:before="120" w:after="120"/>
                <w:ind w:left="1440" w:right="1440"/>
            </w:pPr>
            <w:r>
                <w:t xml:space="preserve"> </w:t>
            </w:r>
        </w:p>
    ]])
end